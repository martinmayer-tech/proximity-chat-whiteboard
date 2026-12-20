import { pathToFileURL } from "node:url";
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { createNote, listNotes, moveNote, reapplyNotes, setNoteText } from "board-model";
import WebSocket from "ws";
import * as Y from "yjs";

// The soak clients (ADR-0070). They run in their own process, so the suite's heap samples cover the server alone.
// Messages: this process sends `ready`, waits for `start`, edits, and sends `done`. On `leave` it closes and exits.

export const BOARD = "board:soak";
export const NOTES_EACH = 2;
const EDIT_MS = 2000;
const SETTLE_MS = 10_000;

export interface SoakDone {
  type: "done";
  edits: number;
  converged: boolean;
  noteCount: number;
  snapshot: string;
  closed: string[];
  resets: number;
}

interface Visitor {
  doc: Y.Doc;
  notes: string[];
  closed: string;
  resets: number;
  /** Set while the visitor reloads the board after a history reset (ADR-0078). */
  recovering: Promise<void> | undefined;
  leave(): void;
}

const BOARD_RESET = "board-reset";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The notes in id order, so two documents compare as text. */
export const snapshot = (doc: Y.Doc) => JSON.stringify(listNotes(doc).sort((a, b) => a.id.localeCompare(b.id)));

interface Link {
  doc: Y.Doc;
  provider: HocuspocusProvider;
  websocket: HocuspocusProviderWebsocket;
  /** True once recovery has replaced this link, so its own close is no failure. */
  retired: boolean;
}

function connect(port: number, visitor: Visitor): Promise<Link> {
  const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${port}`, WebSocketPolyfill: WebSocket });
  const doc = new Y.Doc();
  return new Promise((resolve, reject) => {
    const provider: HocuspocusProvider = new HocuspocusProvider({
      name: BOARD,
      document: doc,
      websocketProvider: websocket,
      onClose: ({ event }) => {
        if (link.retired) return;
        if (event.reason === BOARD_RESET) {
          visitor.recovering ??= recover(port, visitor, link);
          return;
        }
        visitor.closed ||= `${event.code}:${event.reason}`;
      },
      onSynced: () => resolve(link),
      onAuthenticationFailed: ({ reason }) => {
        link.retired = true;
        provider.destroy();
        websocket.destroy();
        reject(new Error(reason));
      },
    });
    const link: Link = { doc, provider, websocket, retired: false };
    provider.attach();
  });
}

/** Reloads the board on a fresh document and writes back the visitor's unsent note changes (ADR-0078). */
async function recover(port: number, visitor: Visitor, old: Link): Promise<void> {
  const pending = old.provider.isSynced && old.provider.unsyncedChanges === 0 ? [] : listNotes(old.doc);
  old.retired = true;
  old.provider.destroy();
  old.websocket.destroy();
  let link: Link | undefined;
  while (!link) {
    // The server refuses the board until its old history unloads, so the visitor retries.
    link = await connect(port, visitor).catch(async (err: unknown) => {
      if (!(err instanceof Error) || err.message !== BOARD_RESET) throw err;
      await sleep(250);
      return undefined;
    });
  }
  reapplyNotes(link.doc, pending);
  visitor.doc = link.doc;
  visitor.leave = () => {
    link.provider.destroy();
    link.websocket.destroy();
  };
  visitor.resets += 1;
  visitor.recovering = undefined;
}

async function visit(port: number): Promise<Visitor> {
  const visitor: Visitor = { doc: new Y.Doc(), notes: [], closed: "", resets: 0, recovering: undefined, leave: () => {} };
  const link = await connect(port, visitor);
  visitor.doc = link.doc;
  visitor.leave = () => {
    link.provider.destroy();
    link.websocket.destroy();
  };
  return visitor;
}

async function run(port: number, clients: number, seconds: number): Promise<void> {
  const send = (message: unknown) => process.send?.(message);
  const visitors: Visitor[] = [];
  for (let i = 0; i < clients; i++) visitors.push(await visit(port));
  visitors.forEach((visitor, i) => {
    for (let n = 0; n < NOTES_EACH; n++) visitor.notes.push(createNote(visitor.doc, { x: i * 250, y: n * 150, text: `c${i}-n${n}` }));
  });
  await new Promise<void>((resolve) => {
    process.once("message", () => resolve());
    send({ type: "ready" });
  });

  const end = Date.now() + seconds * 1000;
  let edits = 0;
  await Promise.all(
    visitors.map(async (visitor, i) => {
      // Jitter spreads the clients across each edit period.
      await sleep(Math.floor(Math.random() * EDIT_MS));
      for (let turn = 0; Date.now() < end; turn++) {
        await visitor.recovering;
        const id = visitor.notes[turn % NOTES_EACH] ?? "";
        moveNote(visitor.doc, id, i * 250 + (turn % 50), (turn % NOTES_EACH) * 150 + (turn % 30));
        if (turn % 5 === 0) setNoteText(visitor.doc, id, `c${i} edit ${turn}`);
        edits += 1;
        await sleep(EDIT_MS);
      }
    }),
  );

  const settleEnd = Date.now() + SETTLE_MS;
  await Promise.all(visitors.map((visitor) => visitor.recovering ?? Promise.resolve()));
  const agree = () => visitors.every((visitor) => snapshot(visitor.doc) === snapshot(visitors[0]!.doc));
  while (!agree() && Date.now() < settleEnd) await sleep(50);
  const first = visitors[0]!.doc;
  const done: SoakDone = {
    type: "done",
    edits,
    converged: agree(),
    noteCount: listNotes(first).length,
    snapshot: snapshot(first),
    closed: visitors.map((visitor) => visitor.closed),
    resets: visitors.reduce((sum, visitor) => sum + visitor.resets, 0),
  };
  process.once("message", () => {
    for (const visitor of visitors) visitor.leave();
    // A recovery may still retry a closed server, so the process ends here on purpose.
    process.exit(0);
  });
  send(done);
}

// The suite imports this file for its types and helpers, so it runs only as the forked entry point.
if (process.send && process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [port, clients, seconds] = process.argv.slice(2).map(Number);
  run(port ?? 0, clients ?? 0, seconds ?? 0).catch((err: unknown) => {
    console.error(err);
    process.exit(1);
  });
}
