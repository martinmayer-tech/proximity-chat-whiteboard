import { afterEach, describe, expect, it } from "vitest";
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { createNote } from "board-model";
import pino from "pino";
import WebSocket from "ws";
import * as Y from "yjs";
import { createSyncServer } from "../src/server.ts";

type SyncServer = ReturnType<typeof createSyncServer>;

const CAP = 20_000;
const LONG_TEXT = "x".repeat(2000);
const servers: SyncServer[] = [];
const clients: Array<{ doc: Y.Doc; provider: HocuspocusProvider; websocket: HocuspocusProviderWebsocket }> = [];
const logLines: string[] = [];
/** One parsed pino log line. */
type LogLine = Record<string, unknown>;

async function startServer(): Promise<SyncServer> {
  const sink = { write: (line: string) => void logLines.push(line) };
  const server = createSyncServer({ port: 0, logger: pino({ level: "info" }, sink), auth: { disabled: true }, maxBoardBytes: CAP });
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

afterEach(async () => {
  for (const client of clients.splice(0)) {
    client.provider.destroy();
    client.websocket.destroy();
    client.doc.destroy();
  }
  for (const server of servers.splice(0)) await server.destroy();
  logLines.length = 0;
});

describe("req-002-size-refusal: sync-server refuses a board past the cap", () => {
  it("AC-1 and AC-2: closes the board with reason board-too-large, keeps it within the cap, and logs", async () => {
    const server = await startServer();
    const closeReasons: string[] = [];
    // The watcher stays connected, so the in-memory board stays loaded and the watcher holds what the server applied.
    const watcher = connect(server, "board:size-cap");
    await waitFor(() => watcher.provider.isSynced);
    const writer = connect(server, "board:size-cap", closeReasons);
    await waitFor(() => writer.provider.isSynced);
    for (let i = 0; i < 20 && !closeReasons.includes("board-too-large"); i++) {
      createNote(writer.doc, { id: `note-${i}`, x: i, y: 0, text: LONG_TEXT });
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    await waitFor(() => closeReasons.includes("board-too-large"));

    await new Promise((resolve) => setTimeout(resolve, 300));
    const stored = Y.encodeStateAsUpdate(watcher.doc).byteLength;
    expect(stored).toBeGreaterThan(CAP / 2);
    expect(stored).toBeLessThanOrEqual(CAP);

    const refusals = logLines.map((line) => JSON.parse(line) as LogLine).filter((entry) => entry.msg === "refused" && entry.reason === "board-too-large");
    expect(refusals.length).toBeGreaterThanOrEqual(1);
    expect(refusals[0]?.documentName).toBe("board:size-cap");
  });
});
