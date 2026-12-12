import { describe, expect, it } from "vitest";
import { stampPresence } from "../src/index.ts";

const user = { id: "user-ada", name: "Ada" };

describe("req-001-malformed-presence: stampPresence never throws", () => {
  it("AC-1: primitive and array states give no presence", () => {
    for (const value of [5, "str", true, null, undefined, [1, 2]]) {
      expect(() => stampPresence(value, user), JSON.stringify(value)).not.toThrow();
      expect(stampPresence(value, user), JSON.stringify(value)).toBeUndefined();
    }
  });
});
