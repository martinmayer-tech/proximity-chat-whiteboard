import { describe, expect, it } from "vitest";
import { heapDrift } from "../soak/soak-settings.ts";

const MIB = 1024 * 1024;
const at = (heaps: number[]) => heaps.map((heap, index) => ({ at: index * 15_000, heap: heap * MIB }));

describe("req-001-history-reset: soak heap drift", () => {
  it("AC-2: drift is the last-quarter mean minus the second-quarter mean", () => {
    expect(heapDrift(at([10, 10, 20, 22, 30, 30, 21, 23]))).toBe(1 * MIB);
    expect(heapDrift(at([10, 11, 12, 13, 14, 15, 16, 17]))).toBe(4 * MIB);
  });

  it("AC-2: fewer than four samples give no drift", () => {
    expect(heapDrift(at([10, 50, 90]))).toBe(0);
  });
});
