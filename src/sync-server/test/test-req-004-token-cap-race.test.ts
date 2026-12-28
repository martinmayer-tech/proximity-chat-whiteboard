import { randomUUID } from "node:crypto";
import pg from "pg";
import pino from "pino";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { openBoardStore, type BoardStore } from "../src/storage.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";

// TEST_DATABASE_URL names an admin connection. CI sets it. Each run gets its own database.
const ADMIN_URL = process.env.TEST_DATABASE_URL;
const MAX_LIVE_TOKENS = 50;

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

/** Sends 80 token issues at once for one person and counts the answers. */
async function burst(h: AgentHarness, person: string): Promise<Record<number, number>> {
  const statuses = await Promise.all(
    Array.from({ length: 80 }, async () => {
      const response = await fetch(`${h.base}/api/v1/agent-tokens`, {
        method: "POST",
        headers: { Authorization: `Bearer ${person}`, "Content-Type": "application/json" },
        body: JSON.stringify({ name: "agent", boards: ["alpha"], access: "read" }),
      });
      return response.status;
    }),
  );
  const counts: Record<number, number> = {};
  for (const status of statuses) counts[status] = (counts[status] ?? 0) + 1;
  return counts;
}

async function listed(h: AgentHarness, person: string): Promise<number> {
  const response = await fetch(`${h.base}/api/v1/agent-tokens`, { headers: { Authorization: `Bearer ${person}` } });
  return ((await response.json()) as { tokens: unknown[] }).tokens.length;
}

describe("req-004-token-cap-race: the token cap holds under parallel issues", () => {
  it("AC-1: the memory store holds the cap", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    await harness.admit(ada);
    expect(await burst(harness, ada)).toEqual({ 201: MAX_LIVE_TOKENS, 409: 80 - MAX_LIVE_TOKENS });
    expect(await listed(harness, ada)).toBe(MAX_LIVE_TOKENS);
  });
});

describe.skipIf(ADMIN_URL === undefined)("req-004-token-cap-race: the PostgreSQL store", () => {
  let admin: pg.Client;
  let store: BoardStore | undefined;
  const name = `token_cap_test_${randomUUID().replaceAll("-", "")}`;

  beforeAll(async () => {
    admin = new pg.Client({ connectionString: ADMIN_URL });
    await admin.connect();
    await admin.query(`CREATE DATABASE ${name}`);
    const url = new URL(ADMIN_URL ?? "");
    url.pathname = `/${name}`;
    store = await openBoardStore(url.toString(), pino({ level: "silent" }));
  });

  afterAll(async () => {
    await store?.close();
    await admin.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
    await admin.end();
  });

  it("AC-2: PostgreSQL holds the cap", async () => {
    harness = await startAgentHarness({ store });
    const ada = await harness.issuer.token("user-ada");
    await harness.admit(ada);
    expect(await burst(harness, ada)).toEqual({ 201: MAX_LIVE_TOKENS, 409: 80 - MAX_LIVE_TOKENS });
    expect(await store?.agentTokens.countLive("user-ada")).toBe(MAX_LIVE_TOKENS);
  });

  it("AC-3: another person keeps their own cap", async () => {
    harness = await startAgentHarness({ store });
    const grace = await harness.issuer.token("user-grace");
    expect(await harness.issue(grace, "read")).toHaveProperty("token");
  });
});
