import { describe, expect, it } from "vitest";
import { aimListener, placeListener } from "./voice.ts";

/** Firefox's AudioListener: no position or orientation AudioParams, only the older setters. */
function firefoxListener() {
  const calls: Array<[string, number[]]> = [];
  return {
    calls,
    listener: {
      setOrientation: (...v: number[]) => calls.push(["setOrientation", v]),
      setPosition: (...v: number[]) => calls.push(["setPosition", v]),
    } as unknown as AudioListener,
  };
}

describe("req-001-cross-browser-projects: Firefox audio listener", () => {
  it("aims a listener that has no orientation params with setOrientation", () => {
    const { calls, listener } = firefoxListener();
    expect(() => aimListener(listener)).not.toThrow();
    expect(calls).toEqual([["setOrientation", [0, 0, -1, 0, 1, 0]]]);
  });

  it("places a listener that has no position params with setPosition", () => {
    const { calls, listener } = firefoxListener();
    placeListener(listener, { x: 1, y: 2, z: 3 }, 0);
    expect(calls).toEqual([["setPosition", [1, 2, 3]]]);
  });
});
