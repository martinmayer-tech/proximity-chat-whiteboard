import { describe, expect, it } from "vitest";
import { MAX_VOICE_LINKS, meshLinks } from "./range.ts";
import type { BoardPoint } from "./spatial.ts";
import { bestAverage } from "./timing.ts";

/** 20 clients spread within 100 units of the origin, with fixed positions. */
function crowd(count = 20): Map<number, BoardPoint | null> {
  const positions = new Map<number, BoardPoint | null>();
  for (let id = 1; id <= count; id++) {
    const angle = (id * 2.399963) % (2 * Math.PI);
    const radius = (id * 37) % 100;
    positions.set(id, { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius });
  }
  return positions;
}

function linksFor(positions: Map<number, BoardPoint | null>, cap: number): Map<number, Set<number>> {
  const result = new Map<number, Set<number>>();
  for (const id of positions.keys()) result.set(id, meshLinks(id, positions, new Set(), cap));
  return result;
}

describe("req-001-link-cap-rule", () => {
  it("AC-1: each client in a crowd of 20 gets at most the cap of 8 peers", () => {
    expect(MAX_VOICE_LINKS).toBe(8);
    const links = linksFor(crowd(), MAX_VOICE_LINKS);
    for (const peers of links.values()) expect(peers.size).toBeLessThanOrEqual(8);
    expect([...links.values()].some((peers) => peers.size > 0)).toBe(true);
  });

  it("AC-2: for any two clients, each lists the other or neither does", () => {
    for (const cap of [1, 2, 8]) {
      const links = linksFor(crowd(), cap);
      for (const [a, peers] of links) {
        expect(peers.has(a)).toBe(false);
        for (const b of peers) expect(links.get(b)?.has(a)).toBe(true);
      }
    }
  });

  it("AC-3: under the cap, the range rule alone decides", () => {
    const positions = new Map<number, BoardPoint | null>([
      [1, { x: 0, y: 0 }],
      [2, { x: 300, y: 0 }],
      [3, { x: 0, y: 900 }],
      [4, { x: -1500, y: 0 }],
      [5, { x: 200, y: 200 }],
      [6, { x: 9000, y: 0 }],
      [7, null],
    ]);
    expect([...meshLinks(1, positions, new Set(), MAX_VOICE_LINKS)].sort()).toEqual([2, 3, 4, 5]);
    expect(meshLinks(6, positions, new Set(), MAX_VOICE_LINKS).size).toBe(0);
    expect(meshLinks(7, positions, new Set(), MAX_VOICE_LINKS).size).toBe(0);
    // A linked peer at 2200 units stays, and an unlinked one at the same distance does not open.
    positions.set(8, { x: 2200, y: 0 });
    expect(meshLinks(1, positions, new Set([8]), MAX_VOICE_LINKS).has(8)).toBe(true);
    expect(meshLinks(1, positions, new Set(), MAX_VOICE_LINKS).has(8)).toBe(false);
  });

  // Stryker instruments the code, so speed checks skip under mutation runs (ADR-0082).
  it.skipIf(process.env.STRYKER_MUTATOR_WORKER !== undefined)("NFR-002: runs in under 1 ms for 50 voice peers", () => {
    const positions = crowd(51);
    expect(bestAverage(() => meshLinks(1, positions, new Set(), MAX_VOICE_LINKS), 100, 5)).toBeLessThan(1);
  });
});
