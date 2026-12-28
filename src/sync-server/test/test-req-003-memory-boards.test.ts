import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { createNote, listNotes } from "board-model";
import { afterEach, describe, expect, it } from "vitest";
import WebSocket from "ws";
import * as Y from "yjs";
import { startAgentHarness, waitFor, type AgentHarness } from "./agent-harness.ts";

const harnesses: AgentHarness[] = [];

afterEach(async () => {
  for (const harness of harnesses.splice(0)) await harness.close();
});

async function memoryServer(): Promise<AgentHarness> {
  const harness = await startAgentHarness();
  harnesses.push(harness);
  return harness;
}

/** Joins a board on its own socket, so the test can leave without closing the server. */
function visit(harness: AgentHarness, board: string, token: string): Promise<{ doc: Y.Doc; leave(): void }> {
  const port = new URL(harness.base).port;
  const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${port}`, WebSocketPolyfill: WebSocket });
  const doc = new Y.Doc();
  return new Promise((resolve, reject) => {
    const provider = new HocuspocusProvider({
      name: `board:${board}`,
      document: doc,
      websocketProvider: websocket,
      token,
      onSynced: () =>
        resolve({
          doc,
          leave() {
            provider.destroy();
            websocket.destroy();
          },
        }),
      onAuthenticationFailed: ({ reason }) => reject(new Error(reason)),
    });
    provider.attach();
  });
}

async function postNote(harness: AgentHarness, token: string): Promise<number> {
  const response = await fetch(`${harness.base}/api/v1/boards/alpha/notes`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ x: 1, y: 2, text: "kept" }),
  });
  return response.status;
}

async function noteTexts(harness: AgentHarness, token: string): Promise<string[]> {
  const response = await fetch(`${harness.base}/api/v1/boards/alpha/notes`, { headers: { Authorization: `Bearer ${token}` } });
  expect(response.status).toBe(200);
  const body = (await response.json()) as { notes: Array<{ text: string }> };
  return body.notes.map((note) => note.text);
}

describe("req-003-memory-boards: memory boards last until a restart", () => {
  it("AC-1: an agent note outlives the request", async () => {
    const harness = await memoryServer();
    const ada = await harness.issuer.token("user-ada");
    const { token } = await harness.issue(ada, "write");
    expect(await postNote(harness, token)).toBe(201);
    expect(await noteTexts(harness, token)).toEqual(["kept"]);
  });

  it("AC-2: a person's board outlives the last connection", async () => {
    const harness = await memoryServer();
    const ada = await harness.issuer.token("user-ada");
    const first = await visit(harness, "alpha", ada);
    createNote(first.doc, { x: 0, y: 0, text: "kept" });
    await new Promise((resolve) => setTimeout(resolve, 200));
    first.leave();
    await new Promise((resolve) => setTimeout(resolve, 300));
    const grace = await harness.issuer.token("user-grace");
    await harness.admit(grace);
    const second = await visit(harness, "alpha", grace);
    expect(await waitFor(() => listNotes(second.doc).length === 1, 1000)).toBe(true);
    expect(listNotes(second.doc)[0]?.text).toBe("kept");
    second.leave();
  });

  it("AC-3: a restart loses memory boards", async () => {
    const before = await memoryServer();
    const ada = await before.issuer.token("user-ada");
    const first = await before.issue(ada, "write");
    expect(await postNote(before, first.token)).toBe(201);
    const after = await memoryServer();
    const adaAgain = await after.issuer.token("user-ada");
    const second = await after.issue(adaAgain, "read");
    expect(await noteTexts(after, second.token)).toEqual([]);
  });
});
