import { randomUUID } from "node:crypto";
import pg from "pg";
import pino from "pino";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { openBoardStore, type BoardStore } from "../src/storage.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { visitBoard } from "./board-visit.ts";
import { testSecret } from "./person-tokens.ts";
import { openStream } from "./stream-client.ts";

// TEST_DATABASE_URL names an admin connection. CI sets it. The file gets its own database.
const ADMIN_URL = process.env.TEST_DATABASE_URL;
const silent = pino({ level: "silent" });
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe.skipIf(ADMIN_URL === undefined)("req-001-shared-revoke: two servers on one database", () => {
  const database = `shared_revoke_${randomUUID().replaceAll("-", "")}`;
  let admin: pg.Client;
  let url: string;
  let stores: BoardStore[] = [];
  let here: AgentHarness;
  let there: AgentHarness;
  let ada: string;
  let bo: string;

  beforeAll(async () => {
    admin = new pg.Client({ connectionString: ADMIN_URL });
    await admin.connect();
    await admin.query(`CREATE DATABASE ${database}`);
    const target = new URL(ADMIN_URL ?? "");
    target.pathname = `/${database}`;
    url = target.toString();
  });
  afterAll(async () => {
    await admin.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`);
    await admin.end();
  });

  beforeEach(async () => {
    stores = [await openBoardStore(url, silent), await openBoardStore(url, silent)];
    const agentTokenSecret = testSecret();
    here = await startAgentHarness({ store: stores[0]!, agentTokenSecret });
    // Both servers trust the same Keycloak stand-in and the same agent token secret.
    there = await startAgentHarness({ store: stores[1]!, auth: here.issuer.settings, agentTokenSecret });
    ada = await here.issuer.token("ada");
    bo = await here.issuer.token("bo");
  });
  afterEach(async () => {
    vi.restoreAllMocks();
    await here.close();
    await there.close();
    for (const store of stores) await store.close();
  });

  // The client library reports 1000 for the close of one board. The reason tells them apart.
  const board = () => `b${randomUUID().slice(0, 8)}`;
  const listeners = async () =>
    (await admin.query<{ pid: number }>("SELECT pid FROM pg_stat_activity WHERE datname = $1 AND query = 'LISTEN board_access'", [database])).rows;
  /** Drops the listener of each server, as a restart of PostgreSQL does. */
  const dropListeners = async () => {
    const pids = await listeners();
    expect(pids).toHaveLength(2);
    for (const { pid } of pids) await admin.query("SELECT pg_terminate_backend($1)", [pid]);
  };
  const removeMember = (name: string, userId: string) =>
    fetch(`${here.base}/api/v1/boards/${name}/members/${userId}`, { method: "DELETE", headers: { Authorization: `Bearer ${ada}` } });

  it("AC-1: a revoke on one server closes the token's socket and stream on the other", async () => {
    const name = board();
    const { id, token } = await here.issue(ada, "write", [name]);
    const other = await here.issue(ada, "write", [name]);
    const socket = await visitBoard(there, name, token);
    const stays = await visitBoard(there, name, other.token);
    const stream = openStream(there, token, name);
    await stream.opened;

    expect(await here.revoke(ada, id)).toBe(204);
    await vi.waitFor(() => expect(socket.closed()).toBe("1000:token-revoked"), { timeout: 1000 });
    expect(await stream.closed).toEqual({ code: 4401, reason: "token-revoked" });
    expect(stays.closed()).toBe("");
  });

  it("AC-2: a removal on one server closes that board on the other, for the person and their agent", async () => {
    const [lost, kept] = [board(), board()];
    await here.admit(ada, lost);
    await here.admit(ada, kept);
    await here.admit(bo, lost);
    await here.admit(bo, kept);
    const { token } = await here.issue(bo, "read", [lost]);
    const person = await visitBoard(there, lost, bo);
    const elsewhere = await visitBoard(there, kept, bo);
    const owner = await visitBoard(there, lost, ada);
    const stream = openStream(there, token, lost);
    await stream.opened;

    expect((await removeMember(lost, "bo")).status).toBe(204);
    await vi.waitFor(() => expect(person.closed()).toBe("1000:not-a-member"), { timeout: 1000 });
    expect(await stream.closed).toEqual({ code: 4403, reason: "not-a-member" });
    expect([elsewhere.closed(), owner.closed()]).toEqual(["", ""]);
  });

  it("AC-3: a call that changes nothing sends no notice", async () => {
    const name = board();
    const { id } = await here.issue(ada, "write", [name]);
    const spy = new pg.Client({ connectionString: url });
    const seen: (string | undefined)[] = [];
    spy.on("notification", ({ payload }) => seen.push(payload));
    await spy.connect();
    await spy.query("LISTEN board_access");

    expect(await here.revoke(bo, id)).toBe(404);
    expect(await here.revoke(ada, id)).toBe(204);
    expect(await here.revoke(ada, id)).toBe(404);
    expect((await removeMember(name, "nobody")).status).toBe(404);
    await pause(200);
    await spy.end();
    expect(seen.map((payload) => JSON.parse(payload ?? "") as unknown)).toEqual([{ tokenId: id }]);
  });

  it("REQ-002 AC-1: a revoke and a removal while the link is down take effect once it returns", async () => {
    const name = board();
    await here.admit(ada, name);
    await here.admit(bo, name);
    const gone = await here.issue(ada, "write", [name]);
    const live = await here.issue(ada, "read", [name]);
    const agent = await visitBoard(there, name, gone.token);
    const stream = openStream(there, gone.token, name);
    await stream.opened;
    const person = await visitBoard(there, name, bo);
    const boStream = openStream(there, (await here.issue(bo, "read", [name])).token, name);
    await boStream.opened;
    const liveStream = openStream(there, live.token, name);
    await liveStream.opened;
    const owner = await visitBoard(there, name, ada);

    await dropListeners();
    // These writes skip both servers, so only the check after the reconnect can find them.
    const direct = new pg.Client({ connectionString: url });
    await direct.connect();
    await direct.query("UPDATE agent_tokens SET revoked_at = now() WHERE id = $1", [gone.id]);
    await direct.query("DELETE FROM board_members WHERE board = $1 AND user_id = 'bo'", [`board:${name}`]);
    await direct.end();

    await vi.waitFor(() => expect([agent.closed(), person.closed()]).toEqual(["1000:token-revoked", "1000:not-a-member"]), { timeout: 3000 });
    expect(await stream.closed).toEqual({ code: 4401, reason: "token-revoked" });
    expect(await boStream.closed).toEqual({ code: 4403, reason: "not-a-member" });
    expect(owner.closed()).toBe("");
    expect(liveStream.socket.readyState).toBe(liveStream.socket.OPEN);
    // The new listener works like the first one.
    const again = await visitBoard(there, name, live.token);
    expect(await here.revoke(ada, live.id)).toBe(204);
    await vi.waitFor(() => expect(again.closed()).toBe("1000:token-revoked"), { timeout: 1000 });
  });

  it("REQ-002 AC-3: a stopped server leaves no listener", async () => {
    expect(await listeners()).toHaveLength(2);
    await there.server.destroy();
    await vi.waitFor(async () => expect(await listeners()).toHaveLength(1), { timeout: 1000 });
  });
});
