import { createNote, listNotes } from "board-model";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import type { BoardStore } from "../src/storage.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { visitBoard } from "./board-visit.ts";
import { createFlakyStore } from "./flaky-store.ts";
import { openStream } from "./stream-client.ts";

const BOARD = "board:alpha";
// Every store of a non-empty board starts a reset.
const ALWAYS = { ratio: 0, forceRatio: 0, minBytes: 0, quietMs: 0 };

let harness: AgentHarness | undefined;
afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

/** A store whose reset waits until the test settles it. */
function heldResets() {
  const flaky = createFlakyStore();
  const calls: Array<{ succeed(): void; fail(): void }> = [];
  const store: BoardStore = {
    ...flaky.store,
    reset: (name, _old, next) =>
      new Promise<void>((resolve, reject) =>
        calls.push({
          succeed() {
            flaky.states.set(name, next);
            resolve();
          },
          fail: () => reject(new Error("archive down")),
        }),
      ),
  };
  const texts = () => {
    const doc = new Y.Doc();
    const state = flaky.states.get(BOARD);
    if (state) Y.applyUpdate(doc, state);
    return listNotes(doc).map((note) => note.text).sort();
  };
  return { flaky, store, calls, texts };
}

/** Holds one board write open, so edits land between the stored state and the reset. */
function holdNextStore(held: ReturnType<typeof heldResets>) {
  const write = held.store.store.bind(held.store);
  let release: () => void = () => undefined;
  let waiting = false;
  held.store.store = async (name, state) => {
    if (!waiting) {
      waiting = true;
      await new Promise<void>((resolve) => (release = resolve));
    }
    return write(name, state);
  };
  return { waiting: () => waiting, release: () => release() };
}

/** Starts a reset while the live board holds an edit that no store has written. */
async function resetWithFreshEdit(held: ReturnType<typeof heldResets>) {
  const gate = holdNextStore(held);
  harness = await startAgentHarness({ store: held.store, history: ALWAYS, storeRetryMs: 100 });
  const visit = await visitBoard(harness, "alpha", await harness.issuer.token("ada"));
  createNote(visit.doc, { x: 1, y: 1, text: "stored" });
  await vi.waitFor(() => expect(gate.waiting()).toBe(true), { timeout: 4000 });
  createNote(visit.doc, { x: 2, y: 2, text: "fresh" });
  await new Promise((resolve) => setTimeout(resolve, 100));
  gate.release();
  await vi.waitFor(() => expect(held.calls).toHaveLength(1), { timeout: 2000 });
  return visit;
}

describe("req-002-reset-failure: a failed reset keeps every edit", () => {
  it("AC-1: the store receives the live document after everyone left", async () => {
    const held = heldResets();
    const visit = await resetWithFreshEdit(held);
    // The last person leaves, so Hocuspocus stores and unloads the board during the reset.
    visit.leave();
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(held.texts()).toEqual(["stored"]);
    held.calls[0]!.fail();
    await vi.waitFor(() => expect(held.texts()).toEqual(["fresh", "stored"]), { timeout: 1500 });
  }, 15_000);

  it("AC-1: the store receives the live document while people stay", async () => {
    const held = heldResets();
    const visit = await resetWithFreshEdit(held);
    // The debounced store of the fresh edit runs during the reset, and writes nothing.
    await new Promise((resolve) => setTimeout(resolve, 2300));
    expect(held.texts()).toEqual(["stored"]);
    held.calls[0]!.fail();
    await vi.waitFor(() => expect(held.texts()).toEqual(["fresh", "stored"]), { timeout: 1500 });
    // The board opens again, and later edits still reach the store.
    expect(visit.closed()).toBe("");
    createNote(visit.doc, { x: 3, y: 3, text: "later" });
    await new Promise((resolve) => setTimeout(resolve, 100));
    visit.leave();
    await vi.waitFor(() => expect(held.texts()).toEqual(["fresh", "later", "stored"]), { timeout: 1500 });
    expect(held.calls).toHaveLength(1);
  }, 15_000);

  it("AC-1: a store that also fails retries until it works", async () => {
    const held = heldResets();
    const visit = await resetWithFreshEdit(held);
    visit.leave();
    await new Promise((resolve) => setTimeout(resolve, 200));
    held.flaky.setFailing(true);
    held.calls[0]!.fail();
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(held.texts()).toEqual(["stored"]);
    held.flaky.setFailing(false);
    await vi.waitFor(() => expect(held.texts()).toEqual(["fresh", "stored"]), { timeout: 1500 });
  }, 15_000);

  it("AC-1: a stop during the reset waits for it, then stores the live document", async () => {
    const held = heldResets();
    const visit = await resetWithFreshEdit(held);
    const stopped = harness!.server.destroy();
    await new Promise((resolve) => setTimeout(resolve, 200));
    held.calls[0]!.fail();
    expect(await stopped).toEqual([]);
    visit.leave();
    expect(held.texts()).toEqual(["fresh", "stored"]);
  }, 15_000);
});

describe("req-002-reset-failure: a stream can't hold a board that resets", () => {
  it("AC-2: the server refuses the stream, and the board opens again after the reset", async () => {
    const held = heldResets();
    const visit = await resetWithFreshEdit(held);
    const h = harness!;
    const ada = await h.issuer.token("ada");
    const agent = await h.issue(ada, "read");
    const stream = openStream(h, agent.token);
    const outcome = await stream.opened.then(() => "opened", (err: Error) => err.message);
    held.calls[0]!.succeed();
    await vi.waitFor(() => expect(visit.closed()).toContain("board-reset"));
    visit.leave();
    const back = await visitBoard(h, "alpha", ada).catch((err: Error) => err.message);
    expect(outcome).toBe('409 {"error":"board-reset"}');
    expect(back).not.toBe("board-reset");
    if (typeof back !== "string") back.leave();
    held.calls[1]?.succeed();
  }, 15_000);
});
