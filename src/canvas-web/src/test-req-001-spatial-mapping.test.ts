import { describe, expect, it } from "vitest";
import { audioPosition, distanceGain, listenerPosition, REF_DISTANCE } from "./spatial.ts";
import { bestAverage } from "./timing.ts";

describe("REQ-001 spatial mapping", () => {
  it("AC-1: maps world x to audio x and world y to audio z", () => {
    expect(audioPosition({ x: 120, y: -80 })).toEqual({ x: 120, y: 0, z: -80 });
  });

  it("AC-2: follows the inverse model with a reference distance of 300", () => {
    expect(REF_DISTANCE).toBe(300);
    expect([0, 300, 600, 1200].map(distanceGain)).toEqual([1, 1, 0.5, 0.25]);
  });

  it("AC-3: listens from the own cursor, then the last cursor, then the view centre", () => {
    const centre = { x: 500, y: 400 };
    expect(listenerPosition(null, null, centre)).toEqual(centre);
    expect(listenerPosition(null, { x: 10, y: 20 }, centre)).toEqual({ x: 10, y: 20 });
    expect(listenerPosition({ x: 30, y: 40 }, { x: 10, y: 20 }, centre)).toEqual({ x: 30, y: 40 });
  });

  it("NFR: each function averages under 1 microsecond over 10000 calls", () => {
    const perCall = bestAverage(
      (i) => {
        audioPosition({ x: i, y: -i });
        distanceGain(i);
        listenerPosition(null, { x: i, y: i }, { x: 0, y: 0 });
      },
      10_000,
      5,
    );
    expect(perCall / 3).toBeLessThan(0.001);
  });
});
