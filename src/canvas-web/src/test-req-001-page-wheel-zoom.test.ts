import { describe, expect, it } from "vitest";
import { wheelSteps } from "./board-input.ts";

const PIXEL = 0;
const LINE = 1;
const PAGE = 2;

describe("REQ-001 page wheel zoom", () => {
  it("AC-1 zooms at least one full step for one page", () => {
    expect(wheelSteps(-1, PAGE, 800)).toBeGreaterThanOrEqual(1);
    expect(wheelSteps(1, PAGE, 800)).toBeLessThanOrEqual(-1);
  });

  it("AC-2 keeps pixel and line steps", () => {
    expect(wheelSteps(-100, PIXEL, 800)).toBe(1);
    expect(wheelSteps(-3, LINE, 800)).toBeCloseTo(0.99);
  });
});
