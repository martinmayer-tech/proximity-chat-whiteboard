import { describe, expect, it } from "vitest";
import { readOptions } from "./options.ts";

describe("req-001-twenty-voices: the options of the check", () => {
  it("runs 20 people for 60 seconds by itself", () => {
    expect(readOptions([])).toEqual({ people: 20, seconds: 60, fullPage: false });
  });

  it("takes a smaller run, and one page with the whole sound of the SDK", () => {
    expect(readOptions(["--people", "5", "--seconds", "20", "--full-page"])).toEqual({ people: 5, seconds: 20, fullPage: true });
  });

  for (const args of [["--people", "21"], ["--people", "3"], ["--people", "4.5"], ["--people", "1e1"], ["--people", ""], ["--seconds", "61"], ["--seconds", "19"]]) {
    it(`AC-2: refuses ${args.join(" ")}`, () => {
      expect(() => readOptions(args)).toThrow(/^--(people|seconds) must be a whole number from \d+ to \d+$/);
    });
  }

  it("AC-2: refuses an unknown option", () => {
    expect(() => readOptions(["--minutes", "1"])).toThrow();
  });
});
