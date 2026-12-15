import { describe, expect, it } from "vitest";
import { readPresence, stampPresence } from "../src/index.ts";

describe("req-001-listed-colour: presence reads only listed colours", () => {
  it("AC-1: a stamped colour reads", () => {
    const stamped = stampPresence({ cursor: { x: 5, y: 6 } }, { id: "u-a", name: "Ada" });
    expect(readPresence(stamped)).toEqual(stamped);
  });

  it("AC-2: a free-form colour drops", () => {
    for (const colour of ["red;}", "#000000", ""]) {
      expect(readPresence({ user: { id: "u-a", name: "Ada", colour }, cursor: { x: 5, y: 6 } })).toBeUndefined();
    }
  });
});
