import { createNote, listNotes } from "board-model";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import { createByteBudget } from "../src/limits.ts";
import type { BoardStore } from "../src/storage.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";

const MIB = 1024 * 1024;

describe("req-001-owner-limits: the byte budget", () => {
  it("lets a call start while budget is left, and starts again after the window", () => {
    let time = 0;
    const budget = createByteBudget(100, 1000, () => time);
    expect(budget.open("ada")).toBe(true);
    budget.charge("ada", 99);
    expect(budget.open("ada")).toBe(true);
    budget.charge("ada", 1);
    expect(budget.open("ada")).toBe(false);
    expect(budget.open("bo")).toBe(true);
    time = 999;
    expect(budget.open("ada")).toBe(false);
    time = 1000;
    expect(budget.open("ada")).toBe(true);
    budget.charge("ada", 100);
    expect(budget.open("ada")).toBe(false);
  });

  it("holds only the owners of the last window", () => {
    let time = 0;
    const budget = createByteBudget(100, 1000, () => time);
    for (let i = 0; i < 50; i++) budget.charge(`owner-${i}`, 1);
    expect(budget.size()).toBe(50);
    time = 1000;
    budget.charge("ada", 1);
    expect(budget.size()).toBe(1);
  });
});

describe("req-001-owner-limits: agent calls of one owner", () => {
  let harness: AgentHarness;
  const fetchState = vi.fn<(name: string) => Promise<Uint8Array | null>>();

  beforeAll(() => {
    // The clock stands still, so every call falls in one window.
    vi.useFakeTimers({ toFake: ["Date"] });
  });
  afterEach(() => harness.close());
  afterAll(() => {
    vi.useRealTimers();
  });

  const call = (token: string, method = "GET", body?: object, board = "alpha") =>
    fetch(`${harness.base}/api/v1/boards/${board}/notes`, {
      method,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }).then(async (response) => ({ status: response.status, body: (await response.json()) as { error?: string; notes?: unknown[] } }));

  const tokensOf = async (person: string, count: number) => {
    const tokens: string[] = [];
    for (let i = 0; i < count; i++) tokens.push((await harness.issue(person, "write")).token);
    return tokens;
  };

  /** A store that holds the board alpha with about 3 MiB of notes. */
  function bigStore(): BoardStore {
    const doc = new Y.Doc();
    doc.transact(() => {
      for (let i = 0; i < 1600; i++) createNote(doc, { x: i, y: 0, text: "x".repeat(1900) });
    });
    const state = Y.encodeStateAsUpdate(doc);
    expect(state.byteLength).toBeGreaterThan(2.9 * MIB);
    fetchState.mockClear().mockImplementation((name) => Promise.resolve(name === "board:alpha" ? state : null));
    return { fetch: fetchState, store: () => Promise.resolve(), close: () => Promise.resolve() } as unknown as BoardStore;
  }

  it("AC-1: four tokens share 60 calls a second, and another owner keeps their own", async () => {
    harness = await startAgentHarness();
    const tokens = await tokensOf(await harness.issuer.token("ada"), 4);
    const replies = await Promise.all(tokens.flatMap((token) => Array.from({ length: 20 }, () => call(token))));
    expect(replies.filter((reply) => reply.status === 200)).toHaveLength(60);
    const refused = replies.filter((reply) => reply.status === 429);
    expect(refused).toHaveLength(20);
    expect(refused[0]?.body.error).toBe("too-many-requests");

    const [other = ""] = await tokensOf(await harness.issuer.token("bo"), 1);
    expect((await call(other)).status).toBe(200);
  });

  it("a call that the token's own cap refuses doesn't count for the owner", async () => {
    harness = await startAgentHarness();
    const [greedy = "", second = "", third = ""] = await tokensOf(await harness.issuer.token("ada"), 3);
    await Promise.all(Array.from({ length: 100 }, () => call(greedy)));
    const replies = await Promise.all([second, third].flatMap((token) => Array.from({ length: 20 }, () => call(token))));
    expect(replies.every((reply) => reply.status === 200)).toBe(true);
  });

  it("AC-2 and AC-3: parallel edits of a 3 MiB board share 8 MiB, and another owner still edits", async () => {
    harness = await startAgentHarness({ store: bigStore() });
    const ada = await harness.issuer.token("ada");
    const tokens = await tokensOf(ada, 3);
    const [other = ""] = await tokensOf(await harness.issuer.token("bo"), 1);
    const watcher = await harness.join("alpha", ada);

    const replies = await Promise.all(tokens.flatMap((token) => [1, 2, 3].map((x) => call(token, "POST", { x, y: 1, text: "agent" }))));
    expect(replies.filter((reply) => reply.status === 201)).toHaveLength(3);
    expect(replies.filter((reply) => reply.status === 429 && reply.body.error === "too-many-requests")).toHaveLength(6);

    expect((await call(other, "POST", { x: 0, y: 2, text: "other" })).status).toBe(201);
    await vi.waitFor(() => expect(listNotes(watcher).some((note) => note.text === "other")).toBe(true), 10_000);
    expect(listNotes(watcher).filter((note) => note.text === "agent")).toHaveLength(3);
  }, 30_000);

  it("AC-2: reads count too, from memory and from the store", async () => {
    harness = await startAgentHarness({ store: bigStore() });
    const [ada = ""] = await tokensOf(await harness.issuer.token("ada"), 1);
    const statuses = [];
    for (let i = 0; i < 5; i++) statuses.push((await call(ada)).status);
    expect(statuses).toEqual([200, 200, 200, 429, 429]);
    // A refused read never asks the store.
    expect(fetchState).toHaveBeenCalledTimes(3);

    const bo = await harness.issuer.token("bo");
    const [other = ""] = await tokensOf(bo, 1);
    await harness.join("alpha", bo);
    const loaded = [];
    for (let i = 0; i < 4; i++) loaded.push((await call(other)).status);
    expect(loaded).toEqual([200, 200, 200, 429]);
  }, 30_000);

  it("with auth off, everyone shares one id, so the owner limits stay out", async () => {
    harness = await startAgentHarness({ auth: { disabled: true } });
    const tokens = await tokensOf(await harness.issuer.token("ada"), 4);
    const replies = await Promise.all(tokens.flatMap((token) => Array.from({ length: 20 }, () => call(token))));
    expect(replies.every((reply) => reply.status === 200)).toBe(true);
  });
});
