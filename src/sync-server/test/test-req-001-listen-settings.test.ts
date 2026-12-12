import { describe, expect, it } from "vitest";
import { readSettings } from "../src/settings.ts";

describe("req-001-listen-settings: blank listen settings give their defaults", () => {
  it("AC-1: blank values give the defaults", () => {
    const settings = readSettings({ PORT: "", HOST: "" });
    expect(settings.PORT).toBe(1234);
    expect(settings.HOST).toBe("127.0.0.1");
  });

  it("AC-2: a port that isn't a number stops startup", () => {
    expect(() => readSettings({ PORT: "abc" })).toThrow(/PORT/);
  });
});
