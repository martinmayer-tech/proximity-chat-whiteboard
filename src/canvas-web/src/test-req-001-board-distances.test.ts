import { readFileSync } from "node:fs";
import { audioPosition, distanceBetween, inRange, nearestInRange, parseDistances, rangeGain, type Distances } from "proximity-model";
import { describe, expect, it } from "vitest";
import { bestAverage } from "./timing.ts";

const { apps } = JSON.parse(readFileSync(new URL("../../../deploy/proximity/apps.json", import.meta.url), "utf8")) as {
  apps: { whiteboard: { distances: Distances } };
};
const { distances } = apps.whiteboard;

describe("req-001-board-distances: the service gives the board the distances it had", () => {
  it("AC-1: full volume to 300, a fade from 1500 to 2000, and a close at 2400", () => {
    expect(parseDistances(distances)).toEqual({ reference: 300, fadeStart: 1500, silence: 2000, close: 2400 });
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

  it("NFR: the choice of voices on a board of 200 takes under 1 ms", () => {
    const others = Array.from({ length: 200 }, (_, i) => ({ id: `peer-${i}`, position: { x: (i * 37) % 3000, y: (i * 91) % 3000 } }));
    expect(nearestInRange({ x: 0, y: 0 }, others, new Set(), distances, 20)).toHaveLength(20);
    expect(bestAverage(() => nearestInRange({ x: 0, y: 0 }, others, new Set(), distances, 20), 100, 5)).toBeLessThan(1);
  });
});
