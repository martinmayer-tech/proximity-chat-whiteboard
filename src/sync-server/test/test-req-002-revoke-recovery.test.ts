import { randomUUID } from "node:crypto";
import { EventEmitter } from "node:events";
import pino from "pino";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listenForRevocations, MAX_RETRY_MS, PING_MS, type ListenClient, type RevocationHandlers } from "../src/revocations.ts";
import { logLines } from "./flaky-store.ts";

/** Stands in for a pg client. `fail` names the step that fails. */
class FakeClient extends EventEmitter implements ListenClient {
  queries: string[] = [];
  ended = 0;
  fail: "connect" | "ping" | undefined;
  constructor(fail?: "connect") {
    super();
    this.fail = fail;
  }
  connect(): Promise<unknown> {
    return this.fail === "connect" ? Promise.reject(new Error("database down")) : Promise.resolve();
  }
  query(sql: string): Promise<unknown> {
    this.queries.push(sql);
    return this.fail === "ping" ? Promise.reject(new Error("no answer")) : Promise.resolve();
  }
  end(): Promise<void> {
    this.ended += 1;
    return Promise.resolve();
  }
  notice(payload: string | undefined): void {
    this.emit("notification", { payload });
  }
}

const TOKEN = randomUUID();
let clients: FakeClient[];
let plan: Array<"connect" | undefined>;
let handlers: { [K in keyof RevocationHandlers]: ReturnType<typeof vi.fn<RevocationHandlers[K]>> };
let log: ReturnType<typeof logLines>;
let stop: (() => Promise<void>) | undefined;

const start = async () => {
  stop = await listenForRevocations({
    logger: pino({}, log.stream),
    handlers,
    createClient() {
      const client = new FakeClient(plan.shift());
      clients.push(client);
      return client;
    },
  });
};
const messages = () => log.lines.map((line) => line["msg"]);

beforeEach(() => {
  vi.useFakeTimers();
  clients = [];
  plan = [];
  log = logLines();
  handlers = { onRevoke: vi.fn(), onRemove: vi.fn(), checkAll: vi.fn(() => Promise.resolve()) };
});
afterEach(async () => {
  await stop?.();
  stop = undefined;
  vi.useRealTimers();
});

describe("req-002-revoke-recovery: the listener heals itself", () => {
  it("AC-1: it listens first, then checks every connection, also after a lost link", async () => {
    handlers.checkAll.mockImplementation(() => {
      expect(clients.at(-1)?.queries).toEqual(["LISTEN board_access"]);
      return Promise.resolve();
    });
    await start();
    expect(handlers.checkAll).toHaveBeenCalledTimes(1);

    clients[0]!.emit("error", new Error("terminated"));
    clients[0]!.emit("end");
    expect(clients[0]!.ended).toBe(1);
    await vi.advanceTimersByTimeAsync(249);
    expect(clients).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(clients).toHaveLength(2);
    expect(handlers.checkAll).toHaveBeenCalledTimes(2);
  });

  it("AC-1: a check that fails runs again on the next connect", async () => {
    handlers.checkAll.mockRejectedValueOnce(new Error("pool down"));
    await start();
    expect(clients[0]!.ended).toBe(1);
    await vi.advanceTimersByTimeAsync(250);
    expect(handlers.checkAll).toHaveBeenCalledTimes(2);
    expect(messages().filter((msg) => msg === "revocation listener ready")).toHaveLength(1);
  });

  it("AC-1: a ping without an answer counts as a lost link", async () => {
    await start();
    await vi.advanceTimersByTimeAsync(PING_MS);
    expect(clients).toHaveLength(1);
    clients[0]!.fail = "ping";
    await vi.advanceTimersByTimeAsync(PING_MS + 250);
    expect(clients).toHaveLength(2);
    // The old link's timer is gone, and the new link has its own.
    await vi.advanceTimersByTimeAsync(PING_MS);
    expect(clients[0]!.queries).toHaveLength(3);
    expect(clients[1]!.queries).toEqual(["LISTEN board_access", "SELECT 1"]);
  });

  it("AC-2: it starts without the database, warns, and waits longer each time up to a limit", async () => {
    plan = Array.from({ length: 8 }, () => "connect" as const);
    await start();
    expect(clients).toHaveLength(1);
    expect(messages()).toEqual(["revocation listener lost"]);
    const waits: number[] = [];
    for (let known = 1; known < 8; known += 1) {
      let waited = 0;
      while (clients.length === known) {
        await vi.advanceTimersByTimeAsync(50);
        waited += 50;
      }
      waits.push(waited);
    }
    expect(waits).toEqual([250, 500, 1000, 2000, 4000, MAX_RETRY_MS, MAX_RETRY_MS]);
    await vi.advanceTimersByTimeAsync(MAX_RETRY_MS);
    expect(messages().at(-1)).toBe("revocation listener ready");
    // A good link starts the waits again from the shortest.
    clients.at(-1)!.emit("end");
    await vi.advanceTimersByTimeAsync(250);
    expect(clients).toHaveLength(10);
  });

  it("AC-3: a stop ends the link and every timer, while it listens or waits", async () => {
    await start();
    await stop?.();
    expect(clients[0]!.ended).toBe(1);
    clients[0]!.emit("end");
    expect(vi.getTimerCount()).toBe(0);
    expect(messages()).not.toContain("revocation listener lost");

    plan = ["connect"];
    clients = [];
    await start();
    expect(vi.getTimerCount()).toBe(1);
    await stop?.();
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(MAX_RETRY_MS);
    expect(clients).toHaveLength(1);
  });

  it("AC-3: a stop while it connects again leaves nothing behind", async () => {
    await start();
    let connected: () => void = () => undefined;
    vi.spyOn(FakeClient.prototype, "connect").mockImplementationOnce(() => new Promise<void>((resolve) => (connected = resolve)));
    clients[0]!.emit("end");
    await vi.advanceTimersByTimeAsync(250);
    expect(clients).toHaveLength(2);
    await stop?.();
    connected();
    await vi.advanceTimersByTimeAsync(0);
    expect(clients[1]!.ended).toBe(1);
    expect(clients[1]!.queries).toEqual([]);
    expect(handlers.checkAll).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("req-001-shared-revoke: a notice names one revoke or removal", () => {
  it("AC-1 and AC-2: each kind reaches its handler", async () => {
    await start();
    clients[0]!.notice(JSON.stringify({ tokenId: TOKEN }));
    clients[0]!.notice(JSON.stringify({ board: "board:alpha", userId: "ada" }));
    expect(handlers.onRevoke.mock.calls).toEqual([[TOKEN]]);
    expect(handlers.onRemove.mock.calls).toEqual([["board:alpha", "ada"]]);
  });

  it("REQ-001: a bad notice changes nothing and leaves a log line without its text", async () => {
    await start();
    const bad = [undefined, "", "{", "null", "{}", '{"tokenId":7}', JSON.stringify({ tokenId: TOKEN, board: "board:alpha", userId: "ada" }), '{"board":"board:alpha"}'];
    for (const payload of bad) clients[0]!.notice(payload);
    expect(handlers.onRevoke).not.toHaveBeenCalled();
    expect(handlers.onRemove).not.toHaveBeenCalled();
    expect(messages().filter((msg) => msg === "bad revocation notice")).toHaveLength(bad.length);
    expect(JSON.stringify(log.lines)).not.toContain("board:alpha");
  });
});
