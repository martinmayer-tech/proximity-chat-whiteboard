import { createNote, listNotes } from "board-model";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import type { BoardStore } from "../src/storage.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { visitBoard } from "./board-visit.ts";
import { createFlakyStore } from "./flaky-store.ts";

const BOARD = "board:alpha";
const NEVER_RETRY = 600_000;
let harness: AgentHarness | undefined;
let stopped = false;
afterEach(async () => {
  if (!stopped) await harness?.close();
  harness = undefined;
  stopped = false;
});

/** A flaky store that counts its failed writes. */
function countedStore() {
  const flaky = createFlakyStore();
  let failures = 0;
  const store: BoardStore = {
    ...flaky.store,
    store: async (name, state) => {
      try {
        await flaky.store.store(name, state);
      } catch (err) {
        failures++;
        throw err;
      }
    },
  };
  const texts = () => {
    const doc = new Y.Doc();
    const state = flaky.states.get(BOARD);
    if (state) Y.applyUpdate(doc, state);
    return listNotes(doc).map((note) => note.text);
  };
  return { flaky, store, texts, failures: () => failures };
}

/** A person stays on the board while one store of their edit fails, and the store then recovers. */
async function editThroughOutage(counted: ReturnType<typeof countedStore>, storeRetryMs: number) {
  harness = await startAgentHarness({ store: counted.store, storeRetryMs });
  const visit = await visitBoard(harness, "alpha", await harness.issuer.token("ada"));
  counted.flaky.setFailing(true);
  createNote(visit.doc, { x: 1, y: 2, text: "kept" });
  await vi.waitFor(() => expect(counted.failures()).toBeGreaterThan(0), { timeout: 5000 });
  counted.flaky.setFailing(false);
  return visit;
}

describe("req-002-reset-safety: an unstored board gets stored", () => {
  it("AC-1: a failed store retries while a person stays on the board", async () => {
    const counted = countedStore();
    const visit = await editThroughOutage(counted, 200);
    await vi.waitFor(() => expect(counted.texts()).toEqual(["kept"]), { timeout: 3000 });
    visit.leave();
  }, 15_000);

  it("AC-1: a stop stores a board whose last store failed", async () => {
    const counted = countedStore();
    const visit = await editThroughOutage(counted, NEVER_RETRY);
    stopped = true;
    expect(await harness!.server.destroy()).toEqual([]);
    expect(counted.texts()).toEqual(["kept"]);
    visit.leave();
  }, 15_000);

  it("AC-1: a board opens again after a store fails and its reset then works", async () => {
    const counted = countedStore();
    let resets = 0;
    counted.store.reset = (name, _old, next) => {
      resets++;
      counted.flaky.states.set(name, next);
      return Promise.resolve();
    };
    // The first store leaves a quiet check behind. The second store fails before that check resets the board.
    harness = await startAgentHarness({
      store: counted.store,
      storeRetryMs: NEVER_RETRY,
      history: { ratio: 0.1, forceRatio: 1e9, minBytes: 0, quietMs: 2500 },
    });
    const token = await harness.issuer.token("ada");
    const visit = await visitBoard(harness, "alpha", token);
    createNote(visit.doc, { x: 1, y: 2, text: "one" });
    await vi.waitFor(() => expect(counted.texts()).toEqual(["one"]), { timeout: 5000 });
    counted.flaky.setFailing(true);
    createNote(visit.doc, { x: 1, y: 2, text: "two" });
    await vi.waitFor(() => expect(counted.failures()).toBeGreaterThan(0), { timeout: 5000 });
    counted.flaky.setFailing(false);
    await vi.waitFor(() => expect(resets).toBe(1), { timeout: 8000 });
    visit.leave();
    await vi.waitFor(async () => (await visitBoard(harness!, "alpha", token)).leave(), { timeout: 5000, interval: 300 });
    stopped = true;
    expect(await harness.server.destroy()).toEqual([]);
  }, 30_000);
});
