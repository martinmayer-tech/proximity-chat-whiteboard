import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { createNote, listNotes } from "board-model";
import pg from "pg";
import pino from "pino";
import WebSocket from "ws";
import * as Y from "yjs";
import { createSyncServer, type SyncServer } from "../src/server.ts";
import { openBoardStore, type BoardStore } from "../src/storage.ts";

// TEST_DATABASE_URL names an admin connection. CI sets it. Each test gets its own database.
const ADMIN_URL = process.env.TEST_DATABASE_URL;
const MAIN = fileURLToPath(new URL("../src/main.ts", import.meta.url));
const silent = pino({ level: "silent" });

interface Client {
  doc: Y.Doc;
  provider: HocuspocusProvider;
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
  const server = createSyncServer({ port: 0, logger: silent, store, auth: { disabled: true } });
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

function disconnect(client: Client): void {
  client.provider.destroy();
  client.provider.configuration.websocketProvider.destroy();
  client.doc.destroy();
}

async function waitFor(check: () => boolean, timeoutMs = 3000): Promise<void> {
  const start = Date.now();
  while (!check()) {
    if (Date.now() - start > timeoutMs) throw new Error("waitFor timed out");
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
}

async function stopAll(): Promise<void> {
  for (const client of clients.splice(0)) disconnect(client);
  for (const server of servers.splice(0)) await server.destroy();
  for (const store of stores.splice(0)) await store.close();
}

describe.skipIf(ADMIN_URL === undefined)("req-001-durable-boards: boards in PostgreSQL", () => {
  beforeAll(async () => {
    admin = new pg.Client({ connectionString: ADMIN_URL });
    await admin.connect();
  });

  afterEach(stopAll);

  afterAll(async () => {
    for (const name of databases) await admin.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
    await admin.end();
  });

  it("AC-1: notes on board:alpha survive a clean restart", async () => {
    const url = await freshDatabase();
    const first = await startServer(url);
    const writer = connect(first, "board:alpha");
    await waitFor(() => writer.provider.synced);
    for (const x of [1, 2, 3]) createNote(writer.doc, { x, y: x, text: `note ${x}` });
    await waitFor(() => writer.provider.unsyncedChanges === 0);
    // Stop the server while the client is still connected, as SIGTERM does.
    await first.destroy();
    await stopAll();

    const second = await startServer(url);
    const reader = connect(second, "board:alpha");
    await waitFor(() => reader.provider.synced && listNotes(reader.doc).length === 3);
    expect(listNotes(reader.doc).map((note) => note.text).sort()).toEqual(["note 1", "note 2", "note 3"]);
  });

  it("AC-2: two starts apply each migration once", async () => {
    const url = await freshDatabase();
    await (await openBoardStore(url, silent)).close();
    await (await openBoardStore(url, silent)).close();
    const client = new pg.Client({ connectionString: url });
    await client.connect();
    const applied = await client.query("SELECT id FROM schema_migrations ORDER BY id");
    const table = await client.query<{ name: string }>("SELECT to_regclass('board_documents') AS name");
    await client.end();
    expect(applied.rows).toEqual([{ id: "0001" }, { id: "0002" }, { id: "0003" }, { id: "0004" }]);
    expect(table.rows[0]?.name).toBe("board_documents");
  });

  it("AC-3: an unreachable database logs an error and exits 1", async () => {
    const child = spawn(process.execPath, ["--experimental-strip-types", MAIN], {
      env: { ...process.env, PORT: "0", AUTH_DISABLED: "true", DATABASE_URL: "postgres://postgres@127.0.0.1:1/none" },
    });
    let output = "";
    child.stdout.on("data", (chunk: Buffer) => (output += chunk.toString()));
    const code = await new Promise<number | null>((resolve) => child.on("exit", resolve));
    const lines = output.trim().split("\n").map((line) => JSON.parse(line) as { level: number; msg: string });
    expect(code).toBe(1);
    expect(lines.some((line) => line.level === 50 && line.msg === "error")).toBe(true);
    expect(output).not.toContain("postgres://");
  }, 15_000);

  it("NFR-003: a 500-note board loads to a new client within 1 s", async () => {
    const url = await freshDatabase();
    const seed = new Y.Doc();
    for (let i = 0; i < 500; i += 1) createNote(seed, { x: i, y: i, text: `note ${i}` });
    const store = await openBoardStore(url, silent);
    await store.store("board:big", Y.encodeStateAsUpdate(seed));
    await store.close();

    const server = await startServer(url);
    const started = Date.now();
    const reader = connect(server, "board:big");
    await waitFor(() => reader.provider.synced && listNotes(reader.doc).length === 500, 2000);
    expect(Date.now() - started).toBeLessThan(1000);
  });
});
