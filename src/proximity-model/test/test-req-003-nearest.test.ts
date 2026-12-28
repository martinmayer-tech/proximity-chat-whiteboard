import { describe, expect, it } from "vitest";
import { nearestInRange } from "../src/index.ts";

const distances = { reference: 1, fadeStart: 5, silence: 10, close: 12 };
const at = (id: string, x: number) => ({ id, position: { x, y: 0 } });
const self = { x: 0, y: 0 };
const none = new Set<string>();

describe("req-003-live-positions: the nearest voices in range", () => {
  it("gives the nearest first, up to the limit", () => {
    expect(nearestInRange(self, [at("c", 9), at("a", 3), at("b", 6)], none, distances, 2)).toEqual(["a", "b"]);
    expect(nearestInRange(self, [at("c", 9), at("a", 3), at("b", 6)], none, distances, 5)).toEqual(["a", "b", "c"]);
  });

  it("opens a voice within silence, and keeps an open one up to close", () => {
    const others = [at("edge", 11), at("gone", 13)];
    expect(nearestInRange(self, others, none, distances, 5)).toEqual([]);
    expect(nearestInRange(self, others, new Set(["edge", "gone"]), distances, 5)).toEqual(["edge"]);
  });

  it("skips people with no position, and hears no one without its own", () => {
    expect(nearestInRange(self, [{ id: "a", position: null }], none, distances, 5)).toEqual([]);
    expect(nearestInRange(null, [at("a", 1)], none, distances, 5)).toEqual([]);
  });

  it("settles equal distances by id, in either order", () => {
    expect(nearestInRange(self, [at("b", 4), at("a", -4)], none, distances, 5)).toEqual(["a", "b"]);
    expect(nearestInRange(self, [at("a", -4), at("b", 4)], none, distances, 5)).toEqual(["a", "b"]);
  });
});
