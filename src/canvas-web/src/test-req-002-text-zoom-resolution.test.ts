import { describe, expect, it } from "vitest";
import { textResolution } from "./board-input.ts";

describe("REQ-002 text zoom resolution", () => {
  it("AC-1 sharpens text with zoom in powers of two", () => {
    expect(textResolution(1, 3)).toBe(4);
    expect(textResolution(2, 1.5)).toBe(4);
    expect(textResolution(1, 1)).toBe(1);
  });

  it("AC-2 stays between the pixel ratio and 8", () => {
    expect(textResolution(2, 0.25)).toBe(2);
    expect(textResolution(1, 50)).toBe(8);
  });
});
