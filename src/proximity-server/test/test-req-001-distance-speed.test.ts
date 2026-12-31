import { audioPosition, distanceBetween, inRange, nearestInRange, rangeGain } from "proximity-model";
import { describe, expect, it } from "vitest";

const distances = { reference: 300, fadeStart: 1500, silence: 2000, close: 2400 };

/** The lowest average per call in milliseconds, so a pause of the runner in one round doesn't fail a test (ADR-0040). */
function bestAverage(run: (call: number) => void, calls: number, rounds: number): number {
  for (let call = 0; call < calls; call++) run(call);
  let best = Infinity;
  for (let round = 0; round < rounds; round++) {
    const started = performance.now();
    for (let call = 0; call < calls; call++) run(call);
    best = Math.min(best, (performance.now() - started) / calls);
  }
  return best;
}

describe("req-001-board-distances: the distance rules at the distances of a real app", () => {
  it("AC-1: full volume to 1500, a fade to 2000, and silence after it", () => {
    expect([0, 1500, 1750, 2000, 2200].map((distance) => rangeGain(distance, distances))).toEqual([1, 1, 0.5, 0, 0]);
  });

  it("AC-1: a voice opens within 2000 and stays up to 2400", () => {
    expect([2000, 2200, 2500].map((distance) => inRange(distance, false, distances))).toEqual([true, false, false]);
    expect([2200, 2400, 2500].map((distance) => inRange(distance, true, distances))).toEqual([true, true, false]);
  });

  it("NFR: each rule averages under 1 microsecond over 10000 calls", () => {
    const perCall = bestAverage(
      (i) => {
        audioPosition({ x: i, y: -i });
        const distance = distanceBetween({ x: i, y: i }, { x: 0, y: 0 });
        rangeGain(distance ?? 0, distances);
        inRange(distance, i % 2 === 0, distances);
      },
      10_000,
      5,
    );
    expect(perCall / 4).toBeLessThan(0.001);
  });

  it("NFR: the choice of voices in a space of 200 takes under 1 ms", () => {
    const others = Array.from({ length: 200 }, (_, i) => ({ id: `peer-${i}`, position: { x: (i * 37) % 3000, y: (i * 91) % 3000 } }));
    expect(nearestInRange({ x: 0, y: 0 }, others, new Set(), distances, 20)).toHaveLength(20);
    expect(bestAverage(() => nearestInRange({ x: 0, y: 0 }, others, new Set(), distances, 20), 100, 5)).toBeLessThan(1);
  });
});
