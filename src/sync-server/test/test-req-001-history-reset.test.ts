// REGRESSION-CANDIDATE: covers board history reset keeps notes and ids while shrinking the stored state, tagged for human review
import { afterEach, describe, expect, it } from "vitest";
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { createNote, listNotes, moveNote } from "board-model";
import pino from "pino";
import WebSocket from "ws";
import * as Y from "yjs";
import { createSyncServer } from "../src/server.ts";

type SyncServer = ReturnType<typeof createSyncServer>;

const HISTORY = { ratio: 2, forceRatio: 3, minBytes: 2000, quietMs: 200 };
const BURST_SIZE = 2000;
const BATCH_SIZE = 100;
const RESET_TIMEOUT_MS = 20_000;
const servers: SyncServer[] = [];
const clients: Array<{ doc: Y.Doc; provider: HocuspocusProvider; websocket: HocuspocusProviderWebsocket }> = [];

async function startServer(): Promise<SyncServer> {
  const server = createSyncServer({
    port: 0,
    logger: pino({ level: "silent" }),
    auth: { disabled: true },
    history: HISTORY,
  });
  servers.push(server);
  await server.listen();
  return server;
}

function connect(server: SyncServer, name: string, closeReasons: string[] = []) {
  const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${server.port}`, WebSocketPolyfill: WebSocket });
  const doc = new Y.Doc();
  // Hocuspocus 4 closes the document, not the shared socket, so the reason arrives on the provider.
  const onClose = ({ event }: { event: { reason: string } }) => void closeReasons.push(event.reason);
  const provider = new HocuspocusProvider({ name, document: doc, websocketProvider: websocket, onClose });
  provider.attach();
  const client = { doc, provider, websocket };
  clients.push(client);
  return client;
}

async function waitFor(check: () => boolean, timeoutMs = 5000): Promise<void> {
  const start = Date.now();
  while (!check()) {
    if (Date.now() - start > timeoutMs) throw new Error("waitFor timed out");
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

/** Moves the same three notes many times, so the board history grows past the reset threshold. */
async function overwriteBurst(doc: Y.Doc, ids: string[]): Promise<void> {
  for (let start = 0; start < BURST_SIZE; start += BATCH_SIZE) {
    for (let i = start; i < start + BATCH_SIZE; i++) moveNote(doc, ids[i % ids.length]!, i, i * 2);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

afterEach(async () => {
  for (const client of clients.splice(0)) {
    client.provider.destroy();
    client.websocket.destroy();
    client.doc.destroy();
  }
  for (const server of servers.splice(0)) await server.destroy();
});

describe("req-001-history-reset: a board past the history ratio is rebuilt from its notes", () => {
  it("AC-1: closes both clients with board-reset, then fresh clients see the same notes in a smaller state", async () => {
    const server = await startServer();
    const closeA: string[] = [];
    const closeB: string[] = [];
    const a = connect(server, "board:history-reset", closeA);
    const b = connect(server, "board:history-reset", closeB);
    await waitFor(() => a.provider.isSynced && b.provider.isSynced);

    const ids = [1, 2, 3].map((x) => createNote(a.doc, { x, y: x, text: `note ${x}` }));
    await overwriteBurst(a.doc, ids);
    const sizeBeforeReset = Y.encodeStateAsUpdate(a.doc).byteLength;
    const lastSeen = listNotes(a.doc);

    await waitFor(() => server.historyResets() >= 1, RESET_TIMEOUT_MS);
    await waitFor(() => closeA.includes("board-reset") && closeB.includes("board-reset"));

    const freshA = connect(server, "board:history-reset");
    const freshB = connect(server, "board:history-reset");
    await waitFor(() => freshA.provider.isSynced && freshB.provider.isSynced);
    await waitFor(() => listNotes(freshA.doc).length === 3 && listNotes(freshB.doc).length === 3);

    expect(listNotes(freshA.doc)).toEqual(listNotes(freshB.doc));
    expect(listNotes(freshA.doc)).toEqual(lastSeen);
    expect(Y.encodeStateAsUpdate(freshA.doc).byteLength).toBeLessThan(sizeBeforeReset);
  }, 60_000);
});
