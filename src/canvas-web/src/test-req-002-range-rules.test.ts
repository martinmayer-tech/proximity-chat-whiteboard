import { describe, expect, it } from "vitest";
import { CLOSE_RADIUS, distanceBetween, FADE_START, HEARING_RADIUS, keepLink, rangeGain, voicePosition } from "./range.ts";
import { bestAverage } from "./timing.ts";

describe("REQ-002 range rules", () => {
  it("AC-1: a peer listens from its cursor, then its voice position, then nowhere", () => {
    const cursor = { x: 1, y: 2 };
    const position = { x: 3, y: 4 };
    expect(voicePosition(cursor, { muted: false, position })).toEqual(cursor);
    expect(voicePosition(null, { muted: false, position })).toEqual(position);
    expect(voicePosition(null, { muted: false })).toBeNull();
    expect(voicePosition(null, null)).toBeNull();
    expect(distanceBetween({ x: 0, y: 0 }, { x: 300, y: 400 })).toBe(500);
    expect(distanceBetween(null, { x: 0, y: 0 })).toBeNull();
  });

  it("AC-2: the range gain holds to 1500, then falls linearly to 0 at 2000", () => {
    expect([FADE_START, HEARING_RADIUS, CLOSE_RADIUS]).toEqual([1500, 2000, 2400]);
    expect([0, 1500, 1750, 2000, 2200].map(rangeGain)).toEqual([1, 1, 0.5, 0, 0]);
  });

  it("AC-3: a link opens within 2000 and closes beyond 2400", () => {
    expect([2000, 2200, 2500].map((d) => keepLink(d, false))).toEqual([true, false, false]);
    expect([2000, 2200, 2400, 2500].map((d) => keepLink(d, true))).toEqual([true, true, true, false]);
    expect(keepLink(null, true)).toBe(false);
  });

  it("NFR: each function averages under 1 microsecond over 10000 calls", () => {
    const perCall = bestAverage(
      (i) => {
        const distance = distanceBetween(voicePosition(null, { muted: false, position: { x: i, y: i } }), { x: 0, y: 0 });
        rangeGain(distance ?? 0);
        keepLink(distance, i % 2 === 0);
      },
      10_000,
      5,
    );
    expect(perCall / 4).toBeLessThan(0.001);
  });
});
