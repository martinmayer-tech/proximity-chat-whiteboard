import { pathToFileURL } from "node:url";
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { createNote, listNotes, moveNote, setNoteText } from "board-model";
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
}

interface Visitor {
  doc: Y.Doc;
  notes: string[];
  closed: string;
  leave(): void;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The notes in id order, so two documents compare as text. */
export const snapshot = (doc: Y.Doc) => JSON.stringify(listNotes(doc).sort((a, b) => a.id.localeCompare(b.id)));

function visit(port: number): Promise<Visitor> {
  const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${port}`, WebSocketPolyfill: WebSocket });
  const doc = new Y.Doc();
  return new Promise((resolve, reject) => {
    const visitor: Visitor = {
      doc,
      notes: [],
      closed: "",
      leave() {
        provider.destroy();
        websocket.destroy();
      },
    };
    const provider = new HocuspocusProvider({
      name: BOARD,
      document: doc,
      websocketProvider: websocket,
      onClose: ({ event }) => {
        visitor.closed ||= `${event.code}:${event.reason}`;
      },
      onSynced: () => resolve(visitor),
      onAuthenticationFailed: ({ reason }) => reject(new Error(reason)),
    });
    provider.attach();
  });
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
        const id = visitor.notes[turn % NOTES_EACH] ?? "";
        moveNote(visitor.doc, id, i * 250 + (turn % 50), (turn % NOTES_EACH) * 150 + (turn % 30));
        if (turn % 5 === 0) setNoteText(visitor.doc, id, `c${i} edit ${turn}`);
        edits += 1;
        await sleep(EDIT_MS);
      }
    }),
  );

  const settleEnd = Date.now() + SETTLE_MS;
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
  };
  process.once("message", () => {
    for (const visitor of visitors) visitor.leave();
    process.disconnect?.();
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
