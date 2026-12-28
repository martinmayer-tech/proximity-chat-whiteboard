import pino from "pino";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { hashInvite, INVITE_MS } from "../src/membership.ts";

// A real database can't fail one chosen query, so a scripted pool stands in. The other store tests use PostgreSQL.
type Result = { rows: Record<string, unknown>[]; rowCount: number };
interface FakeDb {
  log: string[];
  held: number;
  ended: boolean;
  answer: (sql: string) => Result;
}
const db = vi.hoisted((): FakeDb => ({ log: [], held: 0, ended: false, answer: () => ({ rows: [], rowCount: 1 }) }));
vi.mock("pg", async () => {
  const { EventEmitter } = await import("node:events");
  const query = (sql: string) => {
    db.log.push(sql.trim().split(/\s+/).slice(0, 3).join(" "));
    return new Promise<Result>((resolve) => resolve(db.answer(sql)));
  };
  class Pool extends EventEmitter {
    query = query;
    connect() {
      db.held += 1;
      return Promise.resolve({ query, release: () => void (db.held -= 1) });
    }
    end() {
      db.ended = true;
      return Promise.resolve();
    }
  }
  return { default: { Pool } };
});
const { openBoardStore } = await import("../src/storage.ts");

const BOARD = "board:alpha";
const ada = { userId: "ada", name: "Ada" };
const code = hashInvite("code");
const empty: Result = { rows: [], rowCount: 0 };
const failOn = (part: string, other: Result = { rows: [], rowCount: 1 }) => {
  db.answer = (sql) => {
    if (sql.includes(part)) throw new Error("connection lost");
    return sql.startsWith("SELECT") ? empty : other;
  };
};

async function openStore() {
  db.answer = () => ({ rows: [], rowCount: 1 });
  const store = await openBoardStore("postgres://fake", pino({ level: "silent" }));
  db.log = [];
  return store;
}
type Store = Awaited<ReturnType<typeof openStore>>;

beforeEach(() => {
  db.log = [];
  db.held = 0;
  db.ended = false;
});

describe("req-001-board-access: a failed query leaves no half-made change and no held connection", () => {
  const writes: [string, string, (store: Store) => Promise<unknown>][] = [
    ["a claim", "INSERT INTO board_members", (store) => store.members.open(BOARD, ada)],
    ["a join", "INSERT INTO board_members", (store) => store.members.acceptInvite(BOARD, code, ada)],
    ["a removal", "DELETE FROM board_invites", (store) => store.members.remove(BOARD, "ada")],
    ["an invite", "INSERT INTO board_invites", (store) => store.members.createInvite(BOARD, code, new Date(Date.now() + INVITE_MS))],
    ["an archive trim", "DELETE FROM board_history_archive", (store) => store.reset!(BOARD, new Uint8Array([1]), new Uint8Array([2]))],
    ["a history reset", "INSERT INTO board_documents", (store) => store.reset!(BOARD, new Uint8Array([1]), new Uint8Array([2]))],
  ];
  it.each(writes)("%s rolls back", async (_name, part, write) => {
    const store = await openStore();
    failOn(part);
    await expect(write(store)).rejects.toThrow("connection lost");
    expect(db.log.at(-1)).toBe("ROLLBACK");
    expect(db.log).not.toContain("COMMIT");
    expect(db.held).toBe(0);
  });

  it("a rollback that fails too still frees the connection and keeps the first error", async () => {
    const store = await openStore();
    db.answer = (sql) => {
      if (sql === "ROLLBACK") throw new Error("already gone");
      if (sql.includes("DELETE")) throw new Error("connection lost");
      return empty;
    };
    await expect(store.members.remove(BOARD, "ada")).rejects.toThrow("connection lost");
    expect(db.held).toBe(0);
  });

  it("a refused join rolls back, so a full board doesn't spend the invite", async () => {
    const store = await openStore();
    db.answer = (sql) => (sql.includes("count(*)") ? { rows: [{ count: "100" }], rowCount: 1 } : sql.startsWith("SELECT") ? empty : { rows: [], rowCount: 1 });
    expect(await store.members.acceptInvite(BOARD, code, ada)).toBe("board-full");
    expect(db.log.at(-1)).toBe("ROLLBACK");
  });

  it("an outage never reads as a missing member", async () => {
    const store = await openStore();
    failOn("board_members");
    await expect(store.members.role(BOARD, "ada")).rejects.toThrow("connection lost");
    await expect(store.members.memberOf("ada", [BOARD])).rejects.toThrow("connection lost");
    await expect(store.members.list(BOARD)).rejects.toThrow("connection lost");
  });

  it("a failed migration rolls back, frees its lock, and closes the pool", async () => {
    failOn("CREATE TABLE IF NOT EXISTS board_members");
    await expect(openBoardStore("postgres://fake", pino({ level: "silent" }))).rejects.toThrow("connection lost");
    expect(db.log.slice(-2)).toEqual(["ROLLBACK", "SELECT pg_advisory_unlock($1)"]);
    expect([db.held, db.ended]).toEqual([0, true]);
  });
});
