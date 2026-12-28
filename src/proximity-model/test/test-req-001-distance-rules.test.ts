import { describe, expect, it } from "vitest";
import { audioPosition, distanceBetween, inRange, parseDistances, parsePoint, POINT_LIMIT, rangeGain } from "../src/index.ts";

const BOARD = { reference: 300, fadeStart: 1500, silence: 2000, close: 2400 };
const ROOM = { reference: 1, fadeStart: 4, silence: 6, close: 7 };

describe("REQ-001 distance rules", () => {
  it("AC-1: a point is two finite numbers within the limit, and loses other fields", () => {
    expect(parsePoint({ x: 1, y: -2.5, z: 3 })).toEqual({ x: 1, y: -2.5 });
    expect(parsePoint({ x: POINT_LIMIT, y: -POINT_LIMIT })).toEqual({ x: 1e9, y: -1e9 });
    const bad: unknown[] = [null, undefined, "1,2", 5, [1, 2], {}, { x: 1 }, { y: 1 }, { x: "1", y: 2 }, { x: NaN, y: 0 }, { x: 0, y: Infinity }, { x: 1e9 + 1, y: 0 }, { x: 0, y: -1e9 - 1 }];
    for (const value of bad) expect(parsePoint(value), JSON.stringify(value)).toBeUndefined();
  });

  it("AC-1: distances rise in order, and lose other fields", () => {
    expect(parseDistances({ ...BOARD, extra: 1 })).toEqual(BOARD);
    // A reference may equal the fade start, and silence may equal close.
    expect(parseDistances({ reference: 5, fadeStart: 5, silence: 6, close: 6 })).toEqual({ reference: 5, fadeStart: 5, silence: 6, close: 6 });
    expect(parseDistances({ ...BOARD, close: POINT_LIMIT })).toEqual({ ...BOARD, close: POINT_LIMIT });
    const bad: unknown[] = [
      null,
      "300",
      [300, 1500, 2000, 2400],
      {},
      { ...BOARD, reference: 0 },
      { ...BOARD, reference: -1 },
      { ...BOARD, reference: 1501 },
      { ...BOARD, fadeStart: 2000 },
      { ...BOARD, silence: 2401 },
      { ...BOARD, close: 1e9 + 1 },
      { ...BOARD, close: "2400" },
      { ...BOARD, silence: NaN },
    ];
    for (const value of bad) expect(parseDistances(value), JSON.stringify(value)).toBeUndefined();
    // A number as text compares like a number, so each field needs its own type check.
    for (const [key, value] of Object.entries(BOARD)) expect(parseDistances({ ...BOARD, [key]: String(value) }), key).toBeUndefined();
  });

  it("AC-2: the volume in range follows the caller's distances", () => {
    expect([0, 1500, 1750, 2000, 2200].map((d) => rangeGain(d, BOARD))).toEqual([1, 1, 0.5, 0, 0]);
    expect([0, 4, 5, 6, 1750].map((d) => rangeGain(d, ROOM))).toEqual([1, 1, 0.5, 0, 0]);
  });

  it("AC-2: a voice opens up to silence, and stays up to close", () => {
    expect([2000, 2001, 2400].map((d) => inRange(d, false, BOARD))).toEqual([true, false, false]);
    expect([2000, 2400, 2401].map((d) => inRange(d, true, BOARD))).toEqual([true, true, false]);
    expect([6, 7].map((d) => inRange(d, false, ROOM))).toEqual([true, false]);
    expect([inRange(null, true, BOARD), inRange(null, false, BOARD)]).toEqual([false, false]);
  });

  it("AC-2: distance and audio place", () => {
    expect(distanceBetween({ x: 10, y: 20 }, { x: 310, y: 420 })).toBe(500);
    expect([distanceBetween(null, { x: 0, y: 0 }), distanceBetween({ x: 0, y: 0 }, null)]).toEqual([null, null]);
    expect(audioPosition({ x: 3, y: 4 })).toEqual({ x: 3, y: 0, z: 4 });
  });
});
