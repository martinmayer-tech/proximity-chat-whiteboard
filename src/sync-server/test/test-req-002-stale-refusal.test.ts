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

function connect(server: SyncServer, name: string, closeReasons: string[] = [], doc = new Y.Doc()) {
  const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${server.port}`, WebSocketPolyfill: WebSocket });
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

/** Moves the same notes many times, so the board history grows past the reset threshold. */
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

describe("req-002-stale-client-recovery: a client holding pre-reset history is refused and recovers", () => {
  it("AC-1: a stale client that holds the old state is closed with board-reset and the board is unchanged", async () => {
    const server = await startServer();
    const closeA: string[] = [];
    const a = connect(server, "board:stale-refusal", closeA);
    await waitFor(() => a.provider.isSynced);

    const ids = [1, 2, 3].map((x) => createNote(a.doc, { x, y: x, text: `note ${x}` }));
    await overwriteBurst(a.doc, ids);
    // Captured before the reset, so this client carries the pre-reset history.
    const oldState = Y.encodeStateAsUpdate(a.doc);

    await waitFor(() => server.historyResets() >= 1, RESET_TIMEOUT_MS);
    await waitFor(() => closeA.includes("board-reset"));

    const staleDoc = new Y.Doc();
    Y.applyUpdate(staleDoc, oldState);
    const closeStale: string[] = [];
    connect(server, "board:stale-refusal", closeStale, staleDoc);
    await waitFor(() => closeStale.includes("board-reset"));

    const watcher = connect(server, "board:stale-refusal");
    await waitFor(() => watcher.provider.isSynced);
    await waitFor(() => listNotes(watcher.doc).length === 3);
    expect(listNotes(watcher.doc).map((note) => note.id).sort()).toEqual([...ids].sort());
  }, 60_000);

  it("AC-2: a fresh client can create a note after the reset and another fresh client sees it", async () => {
    const server = await startServer();
    const closeA: string[] = [];
    const a = connect(server, "board:after-reset", closeA);
    await waitFor(() => a.provider.isSynced);

    const ids = [1, 2, 3].map((x) => createNote(a.doc, { x, y: x, text: `note ${x}` }));
    await overwriteBurst(a.doc, ids);

    await waitFor(() => server.historyResets() >= 1, RESET_TIMEOUT_MS);
    await waitFor(() => closeA.includes("board-reset"));

    const writerCloses: string[] = [];
    const writer = connect(server, "board:after-reset", writerCloses);
    await waitFor(() => writer.provider.isSynced);
    const newId = createNote(writer.doc, { x: 9, y: 9, text: "after reset" });

    const reader = connect(server, "board:after-reset");
    await waitFor(() => reader.provider.isSynced);
    await waitFor(() => listNotes(reader.doc).some((note) => note.id === newId));

    expect(writerCloses).toEqual([]);
    expect(listNotes(reader.doc).find((note) => note.id === newId)?.text).toBe("after reset");
  }, 60_000);
});
