import { describe, expect, it } from "vitest";
import { facingGain, facingVector, parseFacing } from "../src/index.ts";

describe("0000129 req-003: where a person faces", () => {
  it.each([
    [0, 0],
    [90, 90],
    [360, 0],
    [-90, 270],
    [725.5, 5.5],
  ])("reads %d degrees as %d", (given, read) => expect(parseFacing(given)).toBe(read));

  it.each([undefined, null, NaN, Infinity, "90", {}])("finds no facing in %j", (value) => expect(parseFacing(value)).toBeUndefined());

  it.each([
    [0, 0, -1],
    [90, 1, 0],
    [180, 0, 1],
    [270, -1, 0],
  ])("turns %d degrees into a direction on the page", (facing, x, y) => {
    const vector = facingVector(facing);
    expect(vector.x).toBeCloseTo(x);
    expect(vector.y).toBeCloseTo(y);
  });

  it.each([
    ["in front", 20, 5, 1],
    ["at the side", 10, 40, 0.85],
    ["at the other side", 10, -30, 0.85],
    ["behind", -20, 5, 0.7],
  ])("plays a speaker who faces right to someone %s at the right volume", (_where, x, y, gain) => expect(facingGain({ x: 10, y: 5 }, 90, { x, y })).toBeCloseTo(gain));

  it("doesn't change with distance, and is full all around for no facing or the same place", () => {
    const at = { x: 0, y: 0 };
    expect(facingGain(at, 0, { x: 0, y: 900 })).toBeCloseTo(facingGain(at, 0, { x: 0, y: 1 }));
    expect(facingGain(at, undefined, { x: 0, y: 9 })).toBe(1);
    expect(facingGain(at, 0, at)).toBe(1);
  });
});
