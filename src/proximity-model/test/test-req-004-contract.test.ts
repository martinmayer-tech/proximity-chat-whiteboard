import { describe, expect, it } from "vitest";
import { CONTRACT_VERSION, contractMajor } from "../src/index.ts";

describe("0000128 req-004: the major version of a contract", () => {
  it.each([
    ["1.0.0", 1],
    ["12.34.56", 12],
    ["0.9.0", 0],
  ])("reads %s", (version, major) => {
    expect(contractMajor(version)).toBe(major);
  });

  it.each(["", "next", "1", "v1.0.0", "1.0", "1.0.0-beta", "1.0.0.0"])("finds none in %j", (version) => {
    expect(contractMajor(version)).toBeUndefined();
  });

  it("reads its own version", () => {
    expect(contractMajor(CONTRACT_VERSION)).toBeGreaterThan(0);
  });
});
