import { describe, expect, it } from "vitest";
import type { BoardPoint } from "./spatial.ts";
import { MAX_VOICE_LINKS, meshLinks } from "./range.ts";

const PEOPLE = 20;

/** A seeded generator, so a failing layout repeats. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2 ** 31;
    return state / 2 ** 31;
  };
}

/** Layouts of 20 people, all within the hearing radius of each other. */
function layouts(): Array<[string, Map<number, BoardPoint>]> {
  const ids = Array.from({ length: PEOPLE }, (_, i) => 1000 + i * 7);
  const result: Array<[string, Map<number, BoardPoint>]> = [
    ["one spot", new Map(ids.map((id) => [id, { x: 0, y: 0 }]))],
    ["a line", new Map(ids.map((id, i) => [id, { x: i * 50, y: 0 }]))],
    ["a grid", new Map(ids.map((id, i) => [id, { x: (i % 5) * 200, y: Math.floor(i / 5) * 200 }]))],
    ["a ring", new Map(ids.map((id, i) => [id, { x: 600 * Math.cos((i / PEOPLE) * 2 * Math.PI), y: 600 * Math.sin((i / PEOPLE) * 2 * Math.PI) }]))],
  ];
  for (let seed = 1; seed <= 50; seed++) {
    const next = seeded(seed);
    result.push([`random ${seed}`, new Map(ids.map((id) => [id, { x: next() * 1400, y: next() * 1400 }]))]);
  }
  return result;
}

function allLinks(positions: Map<number, BoardPoint>): Map<number, Set<number>> {
  return new Map([...positions.keys()].map((id) => [id, meshLinks(id, positions, new Set())]));
}

describe("req-002-voice-cap-load: the voice cap with 20 people in range", () => {
  it("AC-1: each person has at most the cap of links", () => {
    for (const [name, positions] of layouts()) {
      for (const [id, links] of allLinks(positions)) expect(links.size, `${name}, ${id}`).toBeLessThanOrEqual(MAX_VOICE_LINKS);
    }
  });

  it("AC-2: every link is mutual and everyone has at least one link", () => {
    for (const [name, positions] of layouts()) {
      const links = allLinks(positions);
      for (const [id, peers] of links) {
        for (const peer of peers) expect(links.get(peer)?.has(id), `${name}: ${id} and ${peer}`).toBe(true);
        expect(peers.size, `${name}: ${id} has no link`).toBeGreaterThan(0);
      }
    }
  });
});
