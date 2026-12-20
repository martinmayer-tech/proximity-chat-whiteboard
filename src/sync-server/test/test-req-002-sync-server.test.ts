import { afterEach, describe, expect, it } from "vitest";
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { createNote, listNotes } from "board-model";
import pino from "pino";
import WebSocket from "ws";
import * as Y from "yjs";
import { createSyncServer } from "../src/server.ts";

type SyncServer = ReturnType<typeof createSyncServer>;

interface Client {
  doc: Y.Doc;
  provider: HocuspocusProvider;
}

const servers: SyncServer[] = [];
const clients: Client[] = [];
const logLines: string[] = [];
/** One parsed pino log line. */
type LogLine = Record<string, unknown>;

async function startServer(): Promise<SyncServer> {
  const sink = { write: (line: string) => void logLines.push(line) };
  const server = createSyncServer({ port: 0, logger: pino({ level: "info" }, sink), auth: { disabled: true } });
  servers.push(server);
  await server.listen();
  return server;
}

function connect(server: SyncServer, name: string): Client {
  const websocket = new HocuspocusProviderWebsocket({
    url: `ws://127.0.0.1:${server.port}`,
    WebSocketPolyfill: WebSocket,
  });
  const doc = new Y.Doc();
  const provider = new HocuspocusProvider({ name, document: doc, websocketProvider: websocket });
  provider.attach();
  const client = { doc, provider };
  clients.push(client);
  return client;
}

async function waitFor(check: () => boolean, timeoutMs = 3000): Promise<void> {
  const start = Date.now();
  while (!check()) {
    if (Date.now() - start > timeoutMs) throw new Error("waitFor timed out");
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
}

afterEach(async () => {
  for (const client of clients.splice(0)) {
    client.provider.destroy();
    client.provider.configuration.websocketProvider.destroy();
    client.doc.destroy();
  }
  for (const server of servers.splice(0)) await server.destroy();
  logLines.length = 0;
});

describe("req-002-sync-server: board sync server", () => {
  it("AC-1: two clients on board:alpha share a note within 500 ms", async () => {
    const server = await startServer();
    const first = connect(server, "board:alpha");
    const second = connect(server, "board:alpha");
    await waitFor(() => first.provider.synced && second.provider.synced);
    const started = Date.now();
    const noteId = createNote(first.doc, { x: 10, y: 20, text: "hello" });
    await waitFor(() => listNotes(second.doc).length === 1, 500);
    expect(Date.now() - started).toBeLessThan(500);
    expect(listNotes(second.doc)[0]?.id).toBe(noteId);
    expect(listNotes(second.doc)[0]?.text).toBe("hello");
  });

  it("AC-2: board:alpha and board:beta stay apart", async () => {
    const server = await startServer();
    const alpha = connect(server, "board:alpha");
    const beta = connect(server, "board:beta");
    await waitFor(() => alpha.provider.synced && beta.provider.synced);
    createNote(alpha.doc, { x: 1, y: 2 });
    const peer = connect(server, "board:alpha");
    await waitFor(() => peer.provider.synced && listNotes(peer.doc).length === 1);
    expect(listNotes(beta.doc)).toHaveLength(0);
  });

  it("AC-3: the name secrets is refused and lists no notes", async () => {
    const server = await startServer();
    const reasons: string[] = [];
    const websocket = new HocuspocusProviderWebsocket({
      url: `ws://127.0.0.1:${server.port}`,
      WebSocketPolyfill: WebSocket,
    });
    const doc = new Y.Doc();
    const provider = new HocuspocusProvider({
      name: "secrets",
      document: doc,
      websocketProvider: websocket,
      onAuthenticationFailed: ({ reason }) => void reasons.push(reason),
    });
    provider.attach();
    clients.push({ doc, provider });
    await waitFor(() => reasons.length > 0);
    expect(provider.synced).toBe(false);
    expect(listNotes(doc)).toHaveLength(0);
    const refused = logLines.map((line) => JSON.parse(line) as Record<string, unknown>);
    expect(refused.some((entry) => entry.msg === "refused" && entry.documentName === "secrets")).toBe(true);
  });

  it("logs a refused name cut to 70 characters", async () => {
    const server = await startServer();
    const reasons: string[] = [];
    const name = "x".repeat(200);
    const websocket = new HocuspocusProviderWebsocket({
      url: `ws://127.0.0.1:${server.port}`,
      WebSocketPolyfill: WebSocket,
    });
    const doc = new Y.Doc();
    const provider = new HocuspocusProvider({
      name,
      document: doc,
      websocketProvider: websocket,
      onAuthenticationFailed: ({ reason }) => void reasons.push(reason),
    });
    provider.attach();
    clients.push({ doc, provider });
    await waitFor(() => reasons.length > 0);
    const entry = logLines
      .map((line) => JSON.parse(line) as Record<string, unknown>)
      .find((item) => item.msg === "refused");
    expect(entry?.documentName).toBe("x".repeat(70));
  });

  it("serves GET /healthz with ok", async () => {
    const server = await startServer();
    const response = await fetch(`http://127.0.0.1:${server.port}/healthz`);
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("ok");
  });

  it("logs one JSON line for connect and disconnect", async () => {
    const server = await startServer();
    const client = connect(server, "board:alpha");
    await waitFor(() => client.provider.synced);
    await waitFor(() => logLines.some((line) => (JSON.parse(line) as LogLine).msg === "connect"));
    client.provider.destroy();
    await waitFor(() => logLines.some((line) => (JSON.parse(line) as LogLine).msg === "disconnect"));
  });

  it("NFR-002: ten clients on one board converge", async () => {
    const server = await startServer();
    const group = Array.from({ length: 10 }, () => connect(server, "board:crowd"));
    await waitFor(() => group.every((client) => client.provider.synced));
    group.forEach((client, index) => createNote(client.doc, { x: index, y: index }));
    await waitFor(() => group.every((client) => listNotes(client.doc).length === 10));
    const ids = group.map((client) =>
      listNotes(client.doc)
        .map((note) => note.id)
        .sort()
        .join(","),
    );
    expect(new Set(ids).size).toBe(1);
  });
});
