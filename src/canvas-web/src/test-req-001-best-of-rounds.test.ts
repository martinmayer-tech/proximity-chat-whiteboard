import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bestAverage } from "./timing.ts";

describe("req-001-best-of-rounds: timing checks keep the best round", () => {
  it("AC-1: a paused round doesn't count", () => {
    // Each call costs 1 ms on the fake clock. Timed round 2 gains a 500 ms pause.
    let clock = 0;
    let round = -1;
    let calls = 0;
    const run = () => {
      clock += 1;
      calls++;
      if (calls % 10 === 0) round++;
      if (round === 2 && calls % 10 === 5) clock += 500;
    };
    expect(bestAverage(run, 10, 5, () => clock)).toBe(1);
    // One warm-up round and five timed rounds ran.
    expect(calls).toBe(60);
    // A function that is slow in every round stays slow.
    expect(bestAverage(() => (clock += 3), 10, 5, () => clock)).toBe(3);
  });

  it("AC-2: the tests keep their limits", () => {
    const limits: Record<string, string> = {
      "test-req-001-spatial-mapping.test.ts": "toBeLessThan(0.001)",
      "test-req-002-range-rules.test.ts": "toBeLessThan(0.001)",
      "test-req-001-link-cap-rule.test.ts": "toBeLessThan(1)",
    };
    for (const [file, limit] of Object.entries(limits)) {
      const source = readFileSync(new URL(file, import.meta.url), "utf8");
      expect(source).toContain("bestAverage(");
      expect(source).toContain(limit);
      expect(source).not.toContain("performance.now()");
    }
  });
});
