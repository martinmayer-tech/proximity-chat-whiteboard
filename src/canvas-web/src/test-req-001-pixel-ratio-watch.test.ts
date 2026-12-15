import { describe, expect, it } from "vitest";
import { watchPixelRatio, type RatioWindow } from "./pixel-ratio.ts";

/** A stand-in window whose ratio the test changes. Each query fires once the ratio leaves its value. */
function fakeWindow(start: number) {
  const queries: { ratio: number; listener: (() => void) | null }[] = [];
  const win = {
    devicePixelRatio: start,
    matchMedia(query: string) {
      const ratio = Number(/resolution: ([\d.]+)dppx/.exec(query)?.[1]);
      const entry: { ratio: number; listener: (() => void) | null } = { ratio, listener: null };
      queries.push(entry);
      return {
        addEventListener: (_type: "change", listener: () => void) => (entry.listener = listener),
        removeEventListener: () => (entry.listener = null),
      };
    },
  };
  const setRatio = (ratio: number) => {
    win.devicePixelRatio = ratio;
    for (const entry of [...queries]) if (entry.ratio !== ratio) entry.listener?.();
  };
  return { win: win as RatioWindow, setRatio };
}

describe("REQ-001 pixel ratio watch", () => {
  it("AC-1 calls back with each new ratio", () => {
    const { win, setRatio } = fakeWindow(1);
    const seen: number[] = [];
    watchPixelRatio(win, (ratio) => seen.push(ratio));
    setRatio(2);
    setRatio(1.5);
    expect(seen).toEqual([2, 1.5]);
  });

  it("AC-2 calls nothing once stopped", () => {
    const { win, setRatio } = fakeWindow(1);
    const seen: number[] = [];
    const stop = watchPixelRatio(win, (ratio) => seen.push(ratio));
    stop();
    setRatio(2);
    expect(seen).toEqual([]);
  });
});
