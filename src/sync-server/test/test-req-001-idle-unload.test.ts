import { createNote, listNotes } from "board-model";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { BoardStore } from "../src/storage.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { visitBoard } from "./board-visit.ts";
import { createFlakyStore } from "./flaky-store.ts";
import { openStream } from "./stream-client.ts";

let harness: AgentHarness;
afterEach(async () => {
  vi.restoreAllMocks();
  await harness.close();
});

const loaded = (count: number, timeout = 1000) => vi.waitFor(() => expect(harness.server.openBoards()).toBe(count), { timeout });
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe("req-001-idle-unload: a board that nobody uses leaves memory", () => {
  it("AC-1: it unloads after the last person, who edited or only looked", async () => {
    harness = await startAgentHarness({ store: createFlakyStore().store });
    const ada = await harness.issuer.token("ada");
    const first = await visitBoard(harness, "alpha", ada);
    const second = await visitBoard(harness, "alpha", ada);
    createNote(first.doc, { x: 1, y: 1, text: "kept" });
    await vi.waitFor(() => expect(listNotes(second.doc)).toHaveLength(1));
    first.leave();
    await wait(100);
    expect(harness.server.openBoards()).toBe(1);
    second.leave();
    await loaded(0);

    const reader = await visitBoard(harness, "alpha", ada);
    expect(listNotes(reader.doc).map((note) => note.text)).toEqual(["kept"]);
    expect(harness.server.openBoards()).toBe(1);
    reader.leave();
    await loaded(0);
  });

  it("AC-1: it unloads after an agent call, and after the last event stream", async () => {
    harness = await startAgentHarness({ store: createFlakyStore().store });
    const { token } = await harness.issue(await harness.issuer.token("ada"), "write");
    const reply = await fetch(`${harness.base}/api/v1/boards/alpha/notes`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ x: 1, y: 1, text: "agent" }),
    });
    expect(reply.status).toBe(201);
    await loaded(0);

    const stream = openStream(harness, token);
    await stream.opened;
    await loaded(1);
    // A crash of the agent drops the socket without a close message.
    stream.socket.terminate();
    await loaded(0);
  });

  it("AC-2: an unstored board stays loaded until a retry stores it", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const flaky = createFlakyStore();
    harness = await startAgentHarness({ store: flaky.store, storeRetryMs: 100 });
    const ada = await harness.issuer.token("ada");
    const visit = await visitBoard(harness, "alpha", ada);
    createNote(visit.doc, { x: 1, y: 1, text: "kept" });
    await wait(100);
    flaky.setFailing(true);
    visit.leave();
    // The server retries several times in this pause.
    await wait(500);
    expect(harness.server.openBoards()).toBe(1);
    expect(flaky.states.has("board:alpha")).toBe(false);

    flaky.setFailing(false);
    await loaded(0);
    const later = await visitBoard(harness, "alpha", ada);
    expect(listNotes(later.doc).map((note) => note.text)).toEqual(["kept"]);
  });

  for (const outcome of ["succeeds", "fails"] as const) {
    it(`AC-3: a board stays loaded during a reset, and unloads once the reset ${outcome}`, async () => {
      const flaky = createFlakyStore();
      let settle: (() => void) | undefined;
      const store: BoardStore = {
        ...flaky.store,
        reset: (name, _old, next) =>
          new Promise<void>((resolve, reject) => {
            settle = () => {
              if (outcome === "fails") return reject(new Error("archive down"));
              flaky.states.set(name, next);
              resolve();
            };
          }),
      };
      harness = await startAgentHarness({ store, history: { ratio: 0, forceRatio: 0, minBytes: 0, quietMs: 0 }, storeRetryMs: 100 });
      const visit = await visitBoard(harness, "alpha", await harness.issuer.token("ada"));
      createNote(visit.doc, { x: 1, y: 1, text: "kept" });
      await wait(100);
      // The store of the last leave starts the reset.
      visit.leave();
      await vi.waitFor(() => expect(settle).toBeDefined(), { timeout: 2000 });
      await wait(300);
      expect(harness.server.openBoards()).toBe(1);
      settle?.();
      await loaded(0);
    });
  }
});
