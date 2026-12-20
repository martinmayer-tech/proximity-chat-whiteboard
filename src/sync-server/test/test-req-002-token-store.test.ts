import { randomUUID } from "node:crypto";
import pg from "pg";
import pino from "pino";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { newTokenRecord, tokenRequest, type AgentTokenRecord } from "../src/agent-tokens.ts";
import { openBoardStore, type BoardStore } from "../src/storage.ts";
import { createMemoryTokenStore, type AgentTokenStore } from "../src/token-store.ts";

// TEST_DATABASE_URL names an admin connection. CI sets it. Each run gets its own database.
const ADMIN_URL = process.env.TEST_DATABASE_URL;
const silent = pino({ level: "silent" });
const DAY_MS = 86_400_000;

function record(ownerId: string, createdAt: Date, days = 30): AgentTokenRecord {
  return newTokenRecord(ownerId, tokenRequest.parse({ name: "agent", boards: ["alpha"], access: "read", expiresInDays: days }), createdAt);
}

/** The same criteria run against each store. */
function contract(open: () => Promise<AgentTokenStore>): void {
  let store: AgentTokenStore;
  beforeAll(async () => {
    store = await open();
  });

  it("AC-1: lists an owner's records, newest first, with no token", async () => {
    const owner = `ada-${randomUUID()}`;
    const first = record(owner, new Date(Date.now() - 2000));
    const second = record(owner, new Date(Date.now() - 1000));
    await store.create(first);
    await store.create(second);
    await store.create(record(`grace-${randomUUID()}`, new Date()));

    const listed = await store.list(owner);
    expect(listed.map((item) => item.id)).toEqual([second.id, first.id]);
    expect(listed[0]).toEqual(second);
    expect(JSON.stringify(listed)).not.toMatch(/eyJ/);
    expect(await store.get(first.id)).toEqual(first);
    expect(await store.get(randomUUID())).toBeNull();
  });

  it("AC-2: only the owner revokes, and only once", async () => {
    const owner = `ada-${randomUUID()}`;
    const token = record(owner, new Date());
    await store.create(token);

    expect(await store.revoke(`grace-${randomUUID()}`, token.id)).toBe(false);
    expect(await store.revoke(owner, token.id)).toBe(true);
    expect(await store.revoke(owner, token.id)).toBe(false);
    expect((await store.get(token.id))?.revokedAt).toBeInstanceOf(Date);
  });

  it("AC-3: counts only live tokens", async () => {
    const owner = `ada-${randomUUID()}`;
    const revoked = record(owner, new Date());
    await store.create(record(owner, new Date()));
    await store.create(revoked);
    await store.create(record(owner, new Date(Date.now() - 2 * DAY_MS), 1));
    await store.revoke(owner, revoked.id);

    expect(await store.countLive(owner)).toBe(1);
  });
}

describe("req-002-token-store: the memory store", () => {
  contract(() => Promise.resolve(createMemoryTokenStore()));
});

describe.skipIf(ADMIN_URL === undefined)("req-002-token-store: the PostgreSQL store", () => {
  let admin: pg.Client;
  let boards: BoardStore | undefined;
  const name = `token_test_${randomUUID().replaceAll("-", "")}`;

  beforeAll(async () => {
    admin = new pg.Client({ connectionString: ADMIN_URL });
    await admin.connect();
    await admin.query(`CREATE DATABASE ${name}`);
  });

  afterAll(async () => {
    await boards?.close();
    await admin.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
    await admin.end();
  });

  contract(async () => {
    const url = new URL(ADMIN_URL ?? "");
    url.pathname = `/${name}`;
    boards = await openBoardStore(url.toString(), silent);
    return boards.agentTokens;
  });
});
