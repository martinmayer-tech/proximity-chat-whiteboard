import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { firstWithin } from "./timing.ts";

describe("req-001-first-within: voice tests skip one slow read", () => {
  it("AC-1: a slow read doesn't count", async () => {
    const values = [1.2, 0.4, 0.1];
    let reads = 0;
    const read = () => Promise.resolve(values[reads++] ?? Number.NaN);
    const result = await firstWithin(read, (value) => value, 1, 3);
    expect(result).toEqual({ value: 0.4, measure: 0.4 });
    expect(reads).toBe(2);
    // With no read inside the limit, the closest read comes back after every try.
    let misses = 0;
    const far = [5, 2, 3];
    const closest = await firstWithin(() => Promise.resolve(far[misses++] ?? Number.NaN), (value) => value, 1, 3);
    expect(closest).toEqual({ value: 2, measure: 2 });
    expect(misses).toBe(3);
  });

  it("AC-2: the tests keep their limits", () => {
    const limits: Record<string, string> = {
      "../e2e-voice/test-req-002-positional-voices.spec.ts": "toBeLessThanOrEqual(1)",
      "../e2e-voice/test-req-003-voice-range.spec.ts": "toBeLessThan(3000)",
    };
    for (const [file, limit] of Object.entries(limits)) {
      const source = readFileSync(new URL(file, import.meta.url), "utf8");
      expect(source).toContain("firstWithin(");
      expect(source).toContain(limit);
    }
  });
});
