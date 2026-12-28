import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { createNote, listNotes } from "board-model";
import { afterEach, describe, expect, it } from "vitest";
import WebSocket from "ws";
import * as Y from "yjs";
import { startAgentHarness, waitFor, type AgentHarness } from "./agent-harness.ts";

const PEOPLE = 20;
const NOTES_EACH = 5;

interface Visitor {
  doc: Y.Doc;
  provider: HocuspocusProvider;
  closed(): string;
  leave(): void;
}

const harnesses: AgentHarness[] = [];
const visitors: Visitor[] = [];

afterEach(async () => {
  for (const visitor of visitors.splice(0)) visitor.leave();
  for (const harness of harnesses.splice(0)) await harness.close();
});

/** Joins the board on its own socket and shows a name in presence, as a browser does. */
function visit(harness: AgentHarness, board: string, token: string, name: string): Promise<Visitor> {
  const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${harness.server.port}`, WebSocketPolyfill: WebSocket });
  const doc = new Y.Doc();
  let closed = "";
  return new Promise((resolve, reject) => {
    const provider = new HocuspocusProvider({
      name: `board:${board}`,
      document: doc,
      websocketProvider: websocket,
      token,
      onClose: ({ event }) => {
        closed ||= `${event.code}:${event.reason}`;
      },
      onSynced: () => {
        provider.setAwarenessField("user", { name });
        resolve({
          doc,
          provider,
          closed: () => closed,
          leave() {
            provider.destroy();
            websocket.destroy();
          },
        });
      },
      onAuthenticationFailed: ({ reason }) => reject(new Error(reason)),
    });
    provider.attach();
  });
}

/** The other people this visitor sees in presence. */
function othersSeen(visitor: Visitor): number {
  const own = visitor.provider.awareness?.clientID;
  let count = 0;
  visitor.provider.awareness?.getStates().forEach((state, clientId) => {
    if (clientId !== own && state["user"]) count += 1;
  });
  return count;
}

describe("req-001-board-load: 20 people on one board", () => {
  it("AC-1 and AC-2: notes converge within 5 seconds, presence shows everyone, and no socket closes", async () => {
    const harness = await startAgentHarness();
    harnesses.push(harness);
    for (let i = 0; i < PEOPLE; i++) {
      const token = await harness.issuer.token(`user-load-${i}`);
      await harness.admit(token, "busy");
      visitors.push(await visit(harness, "busy", token, `Person ${i}`));
    }

    const started = Date.now();
    visitors.forEach((visitor, i) => {
      for (let n = 0; n < NOTES_EACH; n++) createNote(visitor.doc, { x: i * 10, y: n * 10, text: `p${i}-n${n}` });
    });
    const total = PEOPLE * NOTES_EACH;
    const converged = await waitFor(() => visitors.every((visitor) => listNotes(visitor.doc).length === total), 5000);
    const elapsed = Date.now() - started;

    expect(visitors.map((visitor) => listNotes(visitor.doc).length)).toEqual(Array(PEOPLE).fill(total));
    expect(converged).toBe(true);
    expect(elapsed).toBeLessThan(5000);
    expect(await waitFor(() => visitors.every((visitor) => othersSeen(visitor) === PEOPLE - 1), 3000)).toBe(true);
    expect(visitors.map((visitor) => visitor.closed())).toEqual(Array(PEOPLE).fill(""));
  }, 30_000);
});
