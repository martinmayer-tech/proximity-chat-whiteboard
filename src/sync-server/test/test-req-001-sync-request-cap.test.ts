import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { createNote } from "board-model";
import pino from "pino";
import { afterEach, describe, expect, it } from "vitest";
import WebSocket from "ws";
import * as Y from "yjs";
import { createSyncRequestCheck } from "../src/limits.ts";
import { createSyncServer } from "../src/server.ts";
import { authFrame, openWire, syncStep1Frame, waitFor, type WireClient } from "./sync-wire.ts";

type SyncServer = ReturnType<typeof createSyncServer>;
const servers: SyncServer[] = [];
const wires: WireClient[] = [];
const logLines: string[] = [];

async function startServer(options: Partial<Parameters<typeof createSyncServer>[0]> = {}): Promise<SyncServer> {
  const sink = { write: (line: string) => void logLines.push(line) };
  const server = createSyncServer({ port: 0, logger: pino({ level: "info" }, sink), auth: { disabled: true }, ...options });
  servers.push(server);
  await server.listen();
  return server;
}

async function wire(server: SyncServer): Promise<WireClient> {
  const client = await openWire(server.port);
  wires.push(client);
  return client;
}

const refusals = (reason: string) => logLines.filter((line) => line.includes(`"reason":"${reason}"`)).length;

afterEach(async () => {
  for (const client of wires.splice(0)) client.socket.terminate();
  for (const server of servers.splice(0)) await server.destroy();
  logLines.length = 0;
});

describe("req-001-sync-request-cap: sync requests have caps", () => {
  it("AC-1: an eleventh sync request on one socket within 10 seconds closes the board connection", async () => {
    const server = await startServer();
    const client = await wire(server);
    client.socket.send(authFrame("board:alpha"));
    await waitFor(() => client.frames > 0);
    for (let i = 0; i < 11; i += 1) client.socket.send(syncStep1Frame("board:alpha"));
    await waitFor(() => client.closes.has("board:alpha"));
    expect(client.closes.get("board:alpha")).toBe("sync-rate-limited");
  });

  it("AC-1: the check counts per socket and per person in fixed windows", () => {
    let time = 0;
    const check = createSyncRequestCheck({ maxBufferedBytes: 100, perSocket: 2, perPerson: 3, windowMs: 1000, now: () => time });
    const [a, b] = [{ bufferedAmount: 0 }, { bufferedAmount: 0 }];
    expect([check(a, "ada"), check(a, "ada"), check(a, "ada")]).toEqual([undefined, undefined, "sync-rate-limited"]);
    expect([check(b, "ada"), check(b, "ada")]).toEqual([undefined, "sync-rate-limited"]);
    // The anonymous id skips the person cap, so only the socket cap applies.
    const c = { bufferedAmount: 0 };
    expect([check(c, "anonymous"), check(c, "anonymous"), check(c, "anonymous")]).toEqual([undefined, undefined, "sync-rate-limited"]);
    time = 1000;
    expect(check(a, "ada")).toBeUndefined();
  });

  it("AC-2: a socket with more unsent bytes than the cap gets no more replies", () => {
    const check = createSyncRequestCheck({ maxBufferedBytes: 100, perSocket: 10, perPerson: 10, windowMs: 1000 });
    expect(check({ bufferedAmount: 100 }, "ada")).toBeUndefined();
    expect(check({ bufferedAmount: 101 }, "ada")).toBe("slow-reader");
  });

  it("AC-2: a paused reader on a running server meets the slow-reader check", async () => {
    const server = await startServer({ maxBoardBytes: 40_000, syncRequestsPerSocket: 2000 });
    const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${server.port}`, WebSocketPolyfill: WebSocket });
    const doc = new Y.Doc();
    const provider = new HocuspocusProvider({ name: "board:alpha", document: doc, websocketProvider: websocket });
    provider.attach();
    await waitFor(() => provider.synced);
    // A small board keeps each reply cheap, so the test adds little CPU load beside other files.
    for (let i = 0; i < 15; i += 1) createNote(doc, { x: i, y: 0, text: "x".repeat(2000) });
    await waitFor(() => !provider.hasUnsyncedChanges);
    provider.destroy();
    websocket.destroy();
    const client = await wire(server);
    client.socket.send(authFrame("board:alpha"));
    await waitFor(() => client.frames > 0);
    // The client stops reading, so replies stay in the server's send buffer.
    (client.socket as unknown as { _socket: { pause(): void } })._socket.pause();
    for (let i = 0; i < 2000 && refusals("slow-reader") === 0; i += 1) {
      client.socket.send(syncStep1Frame("board:alpha"));
      await new Promise((resolve) => setTimeout(resolve, 2));
    }
    expect(refusals("slow-reader")).toBe(1);
  });

  it("AC-3: a page that joins a board meets no cap", async () => {
    const server = await startServer();
    const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${server.port}`, WebSocketPolyfill: WebSocket });
    const provider = new HocuspocusProvider({ name: "board:alpha", document: new Y.Doc(), websocketProvider: websocket });
    provider.attach();
    await waitFor(() => provider.synced);
    expect(refusals("sync-rate-limited") + refusals("slow-reader")).toBe(0);
    provider.destroy();
    websocket.destroy();
  });
});
