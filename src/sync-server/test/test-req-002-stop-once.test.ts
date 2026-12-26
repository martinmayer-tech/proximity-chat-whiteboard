import { describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import { followUnlessResetting } from "../src/board-events.ts";
import { stopOnce } from "../src/startup.ts";

describe("req-002-stop-once: a second stop signal waits for the first stop", () => {
  it("AC-1: both signals share one stop", async () => {
    let finish: () => void = () => undefined;
    const stop = vi.fn<(signal: string) => Promise<void>>(() => new Promise((resolve) => (finish = resolve)));
    const once = stopOnce(stop);
    const first = once("SIGINT");
    const second = once("SIGTERM");
    expect(stop.mock.calls).toEqual([["SIGINT"]]);
    expect(second).toBe(first);
    finish();
    await second;
  });
});

describe("req-002-stop-once: a follow that a reset overtakes", () => {
  it("AC-2: closes again, and refuses with board-reset", async () => {
    let resetting = false;
    const close = vi.fn(() => Promise.resolve());
    const open = vi.fn(() => {
      resetting = true;
      return Promise.resolve({ doc: new Y.Doc(), close });
    });
    await expect(followUnlessResetting(open, () => resetting)).rejects.toMatchObject({ status: 409, code: "board-reset" });
    expect(close).toHaveBeenCalledTimes(1);
    await expect(followUnlessResetting(open, () => resetting)).rejects.toMatchObject({ code: "board-reset" });
    expect(open).toHaveBeenCalledTimes(1);
  });
});
