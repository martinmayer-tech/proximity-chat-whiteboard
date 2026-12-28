import { randomUUID } from "node:crypto";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import pg from "pg";
import pino from "pino";
import { openBoardStore, type BoardStore } from "../src/storage.ts";

// TEST_DATABASE_URL names an admin connection. CI sets it. Each test gets its own database.
const ADMIN_URL = process.env.TEST_DATABASE_URL;
const BOARD = "board:busy";
const NEW_STATE = new Uint8Array([9]);
const text = (value: string) => new TextEncoder().encode(value);

describe.skipIf(ADMIN_URL === undefined)("req-001-archive-limit: a reset trims the board's archive", () => {
  let admin: pg.Client;
  let database = "";
  let client: pg.Client;
  let store: BoardStore;

  /** Adds a row archived at noon UTC, plus the seconds, some days ago. */
  const seed = (name: string, state: string, daysAgo: number, seconds = 0) =>
    client.query(
      `INSERT INTO board_history_archive (name, state, archived_at)
       VALUES ($1, $2, (date_trunc('day', now() AT TIME ZONE 'UTC') + interval '12 hours') AT TIME ZONE 'UTC'
         - make_interval(days => $3) + make_interval(secs => $4))`,
      [name, Buffer.from(state), daysAgo, seconds],
    );
  const reset = (state: string) => store.reset!(BOARD, text(state), NEW_STATE);
  /** The archived states of the board, newest first. */
  async function kept(name = BOARD): Promise<string[]> {
    const { rows } = await client.query<{ state: Buffer }>("SELECT state FROM board_history_archive WHERE name = $1 ORDER BY archived_at DESC, id DESC", [name]);
    return rows.map((row) => row.state.toString());
  }

  beforeAll(async () => {
    admin = new pg.Client({ connectionString: ADMIN_URL });
    await admin.connect();
  });
  beforeEach(async () => {
    database = `board_test_${randomUUID().replaceAll("-", "")}`;
    await admin.query(`CREATE DATABASE ${database}`);
    const url = new URL(ADMIN_URL ?? "");
    url.pathname = `/${database}`;
    store = await openBoardStore(url.toString(), pino({ level: "silent" }));
    client = new pg.Client({ connectionString: url.toString() });
    await client.connect();
  });
  afterEach(async () => {
    await store.close();
    await client.end();
    await admin.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`);
  });
  afterAll(() => admin.end());

  it("AC-1: nine rows stay at most, however many days hold a reset", async () => {
    for (let day = 12; day >= 1; day--) {
      for (const part of [1, 2, 3]) await seed(BOARD, `day-${day} part-${part}`, day, part);
    }
    for (let i = 1; i <= 5; i++) await reset(`today-${i}`);
    // The last row of today is one of the 3 newest, so 6 earlier days fill the rest of the 7.
    expect(await kept()).toEqual(["today-5", "today-4", "today-3", ...[1, 2, 3, 4, 5, 6].map((day) => `day-${day} part-3`)]);
  });

  it("AC-1: the 3 newest rows stay when they span two days", async () => {
    for (let day = 9; day >= 1; day--) await seed(BOARD, `day-${day}`, day);
    await seed(BOARD, "day-1 later", 1, 1);
    await seed(BOARD, "day-1 last", 1, 2);
    await reset("today");
    expect(await kept()).toEqual(["today", "day-1 last", "day-1 later", ...[2, 3, 4, 5, 6].map((day) => `day-${day}`)]);
  });

  it("AC-1: days follow UTC, whatever the time zone of the database", async () => {
    // These times fall on two days in Kiribati and on one day in UTC.
    await admin.query(`ALTER DATABASE ${database} SET timezone TO 'Pacific/Kiritimati'`);
    await store.close();
    const url = new URL(ADMIN_URL ?? "");
    url.pathname = `/${database}`;
    store = await openBoardStore(url.toString(), pino({ level: "silent" }));
    await seed(BOARD, "same day, early", 2, -3 * 3600);
    await seed(BOARD, "same day, late", 2, 0);
    for (let i = 1; i <= 3; i++) await reset(`today-${i}`);
    expect(await kept()).toEqual(["today-3", "today-2", "today-1", "same day, late"]);
  });

  it("AC-2: a burst of resets keeps the last state of an earlier day, even a year old", async () => {
    await seed(BOARD, "good state", 365);
    for (let i = 1; i <= 20; i++) await reset(`burst-${i}`);
    expect(await kept()).toEqual(["burst-20", "burst-19", "burst-18", "good state"]);
  });

  it("AC-3: another board keeps every row", async () => {
    for (let i = 1; i <= 6; i++) await seed("board:other", `other-${i}`, 1, i);
    for (let i = 1; i <= 5; i++) await reset(`burst-${i}`);
    expect(await kept("board:other")).toHaveLength(6);
  });

  it("AC-3: a reset that fails deletes nothing and adds nothing", async () => {
    for (let i = 1; i <= 5; i++) await seed(BOARD, `old-${i}`, 1, i);
    await client.query("ALTER TABLE board_documents ADD CONSTRAINT refuse CHECK (false)");
    await expect(reset("new")).rejects.toThrow(/refuse/);
    expect(await kept()).toHaveLength(5);
  });
});
