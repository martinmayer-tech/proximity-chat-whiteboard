import { randomUUID } from "node:crypto";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { createNote, listNotes, moveNote } from "board-model";
import pg from "pg";
import pino from "pino";
import WebSocket from "ws";
import * as Y from "yjs";
import { createSyncServer, type SyncServer } from "../src/server.ts";
import { openBoardStore, type BoardStore } from "../src/storage.ts";

// TEST_DATABASE_URL names an admin connection. CI sets it. Each test gets its own database.
const ADMIN_URL = process.env.TEST_DATABASE_URL;
const HISTORY = { ratio: 2, forceRatio: 3, minBytes: 2000, quietMs: 200 };
const BURST_SIZE = 2000;
const BATCH_SIZE = 100;
const RESET_TIMEOUT_MS = 20_000;
const silent = pino({ level: "silent" });

interface Client {
  doc: Y.Doc;
  provider: HocuspocusProvider;
  websocket: HocuspocusProviderWebsocket;
}

const servers: SyncServer[] = [];
const stores: BoardStore[] = [];
const clients: Client[] = [];
const databases: string[] = [];
let admin: pg.Client;

function databaseUrl(name: string): string {
  const url = new URL(ADMIN_URL ?? "");
  url.pathname = `/${name}`;
  return url.toString();
}

async function freshDatabase(): Promise<string> {
  const name = `board_test_${randomUUID().replaceAll("-", "")}`;
  await admin.query(`CREATE DATABASE ${name}`);
  databases.push(name);
  return databaseUrl(name);
}

async function startServer(url: string): Promise<SyncServer> {
  const store = await openBoardStore(url, silent);
  stores.push(store);
  const server = createSyncServer({ port: 0, logger: silent, store, auth: { disabled: true }, history: HISTORY });
  servers.push(server);
  await server.listen();
  return server;
}

function connect(server: SyncServer, name: string, closeReasons: string[] = []): Client {
  const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${server.port}`, WebSocketPolyfill: WebSocket });
  const doc = new Y.Doc();
  const onClose = ({ event }: { event: { reason: string } }) => void closeReasons.push(event.reason);
  const provider = new HocuspocusProvider({ name, document: doc, websocketProvider: websocket, onClose });
  provider.attach();
  const client = { doc, provider, websocket };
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

/** Moves the same notes many times, so the board history grows past the reset threshold. */
async function overwriteBurst(doc: Y.Doc, ids: string[]): Promise<void> {
  for (let start = 0; start < BURST_SIZE; start += BATCH_SIZE) {
    for (let i = start; i < start + BATCH_SIZE; i++) moveNote(doc, ids[i % ids.length]!, i, i * 2);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

async function stopAll(): Promise<void> {
  for (const client of clients.splice(0)) {
    client.provider.destroy();
    client.websocket.destroy();
    client.doc.destroy();
  }
  for (const server of servers.splice(0)) await server.destroy();
  for (const store of stores.splice(0)) await store.close();
}

describe.skipIf(ADMIN_URL === undefined)("req-003-history-archive: a reset archives the replaced state in PostgreSQL", () => {
  beforeAll(async () => {
    admin = new pg.Client({ connectionString: ADMIN_URL });
    await admin.connect();
  });

  afterEach(stopAll);

  afterAll(async () => {
    for (const name of databases) await admin.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
    await admin.end();
  });

  it("AC-1: after a reset, board_history_archive holds one row for the board whose state lists the same 3 notes", async () => {
    const url = await freshDatabase();
    // Unique per run, so reruns against the same database never collide.
    const name = `board:archive-${randomUUID()}`;
    const server = await startServer(url);
    const closeWriter: string[] = [];
    const writer = connect(server, name, closeWriter);
    await waitFor(() => writer.provider.isSynced);

    const ids = [1, 2, 3].map((x) => createNote(writer.doc, { x, y: x, text: `note ${x}` }));
    await overwriteBurst(writer.doc, ids);
    await waitFor(() => server.historyResets() >= 1, RESET_TIMEOUT_MS);

    const client = new pg.Client({ connectionString: url });
    await client.connect();
    try {
      const count = await client.query<{ n: number }>("SELECT count(*)::int AS n FROM board_history_archive WHERE name = $1", [name]);
      expect(count.rows[0]?.n).toBe(1);

      const row = await client.query<{ state: Uint8Array }>("SELECT state FROM board_history_archive WHERE name = $1", [name]);
      const archived = new Y.Doc();
      Y.applyUpdate(archived, new Uint8Array(row.rows[0]?.state ?? []));
      expect(listNotes(archived).map((note) => note.id).sort()).toEqual([...ids].sort());
    } finally {
      await client.end();
    }
  }, 60_000);
});
