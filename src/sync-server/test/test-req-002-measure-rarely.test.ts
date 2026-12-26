import pino from "pino";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import { createHistoryReset, type HistorySettings } from "../src/history.ts";

const NAME = "board:a";

beforeEach(() => void vi.useFakeTimers({ now: 1_000_000 }));
afterEach(() => void vi.useRealTimers());

/** A history whose measure returns a ratio the test sets. */
function setup(settings: Partial<HistorySettings> = {}, resetFails = false) {
  const doc = new Y.Doc();
  doc.getMap("notes").set("n", "x".repeat(200));
  const state = { ratio: 1 };
  const measure = vi.fn(() => ({ stored: 200, rebuilt: 1, ratio: state.ratio }));
  const reset = vi.fn(() => (resetFails ? Promise.reject(new Error("down")) : Promise.resolve()));
  const history = createHistoryReset({
    settings: { ratio: 4, forceRatio: 8, minBytes: 100, quietMs: 2000, measureMs: 30_000, ...settings },
    boards: { reset },
    logger: pino({ level: "silent" }),
    closeBoard: () => undefined,
    measure,
  });
  return { doc, state, measure, reset, history };
}

describe("req-002-measure-rarely: the history check rebuilds a board rarely", () => {
  it("AC-1: a board under the size floor skips the rebuild", async () => {
    const t = setup({ minBytes: 10_000 });
    await t.history.afterStore(NAME, t.doc);
    expect(t.measure).not.toHaveBeenCalled();
  });

  it("AC-1: many stores measure once in 30 s, and a later check still resets", async () => {
    const t = setup();
    for (let i = 0; i < 10; i++) {
      await t.history.afterStore(NAME, t.doc);
      await vi.advanceTimersByTimeAsync(1000);
    }
    expect(t.measure).toHaveBeenCalledTimes(1);
    // The board outgrows the ratio with no further store, so only the timer can find it.
    t.state.ratio = 9;
    await vi.advanceTimersByTimeAsync(19_999);
    expect(t.reset).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(t.measure).toHaveBeenCalledTimes(2);
    expect(t.reset).toHaveBeenCalledTimes(1);
  });

  it("AC-1: a busy board past the ratio resets at its first pause, without another rebuild", async () => {
    const t = setup();
    t.state.ratio = 5;
    for (let i = 0; i < 5; i++) {
      t.history.noteChange(NAME);
      await t.history.afterStore(NAME, t.doc);
      await vi.advanceTimersByTimeAsync(1000);
    }
    expect(t.reset).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2000);
    expect(t.reset).toHaveBeenCalledTimes(1);
    expect(t.measure).toHaveBeenCalledTimes(1);
  });

  it("AC-1: a failed reset waits for the next measure before it runs again", async () => {
    const t = setup({}, true);
    t.state.ratio = 9;
    await t.history.afterStore(NAME, t.doc);
    await t.history.afterStore(NAME, t.doc);
    expect(t.reset).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(t.reset).toHaveBeenCalledTimes(2);
  });

  it("AC-1: an unload stops the pending check", async () => {
    const t = setup();
    await t.history.afterStore(NAME, t.doc);
    await t.history.afterStore(NAME, t.doc);
    t.history.forget(NAME);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(t.measure).toHaveBeenCalledTimes(1);
  });
});
