import { describe, expect, it } from "vitest";
import { editorBox, gridLayout, wheelSteps } from "./board-input.ts";

const DOM_DELTA_PIXEL = 0;
const DOM_DELTA_LINE = 1;

describe("req-002-view-layout", () => {
  it("AC-1: turns wheel deltas into clamped zoom steps", () => {
    expect(wheelSteps(-100, DOM_DELTA_PIXEL)).toBe(1);
    expect(wheelSteps(-1000, DOM_DELTA_PIXEL)).toBe(3);
    expect(wheelSteps(1000, DOM_DELTA_PIXEL)).toBe(-3);
    expect(wheelSteps(3, DOM_DELTA_LINE)).toBeCloseTo(-0.99);
  });

  it("AC-2: doubles the grid spacing until dots are at least 12 pixels apart", () => {
    const far = gridLayout({ x: 0, y: 0, zoom: 0.1 }, 800, 600);
    expect(far.step).toBeGreaterThanOrEqual(12);
    expect(far.spacing).toBe(128);
    expect(far.radius).toBe(0.75);
    const near = gridLayout({ x: 40, y: -40, zoom: 4 }, 800, 600);
    expect(near).toEqual({ spacing: 32, step: 128, radius: 2, first: { x: -32, y: -96 } });
  });

  it("AC-3: places the editor over its note at the camera zoom", () => {
    const box = editorBox({ x: 100, y: 50, zoom: 2 }, { x: 150, y: 100, w: 200, h: 100 });
    expect(box).toEqual({ left: 100, top: 100, width: 400, height: 200, fontSize: 28, padding: 16 });
  });
});
