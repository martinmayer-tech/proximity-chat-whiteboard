import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { growthAllowed, soakSettings, windowsWithoutStore } from "../soak/soak-settings.ts";

describe("req-001-board-soak: soak settings and checks", () => {
  it("defaults to 60 clients for 180 seconds", () => {
    expect(soakSettings({})).toEqual({ clients: 60, seconds: 180 });
    expect(soakSettings({ SOAK_CLIENTS: "100", SOAK_SECONDS: "30" })).toEqual({ clients: 100, seconds: 30 });
  });

  it("an out-of-range or non-number value names its setting", () => {
    expect(() => soakSettings({ SOAK_CLIENTS: "49" })).toThrow(/SOAK_CLIENTS/);
    expect(() => soakSettings({ SOAK_CLIENTS: "101" })).toThrow(/SOAK_CLIENTS/);
    expect(() => soakSettings({ SOAK_SECONDS: "29" })).toThrow(/SOAK_SECONDS/);
    expect(() => soakSettings({ SOAK_SECONDS: "abc" })).toThrow(/SOAK_SECONDS/);
  });

  it("AC-2: growth may reach 25% or 32 MiB, whichever is larger", () => {
    const mib = 1024 * 1024;
    expect(growthAllowed(64 * mib)).toBe(32 * mib);
    expect(growthAllowed(400 * mib)).toBe(100 * mib);
  });

  it("AC-3: lists each 30-second window with no store", () => {
    expect(windowsWithoutStore([5_000, 40_000, 70_000], 0, 90_000, 30_000)).toEqual([]);
    expect(windowsWithoutStore([5_000, 70_000], 0, 90_000, 30_000)).toEqual([1]);
  });

  it("the soak has its own script and config", () => {
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { scripts: Record<string, string> };
    expect(pkg.scripts["soak"]).toBe("vitest run --config vitest.soak.config.ts");
  });
});

describe("req-001-board-soak: CI runs the soak", () => {
  it("the unit job runs the soak after the unit tests", () => {
    const ci = readFileSync(new URL("../../../.github/workflows/app-ci.yml", import.meta.url), "utf8");
    const unit = ci.indexOf("Unit and integration tests");
    const soak = ci.indexOf("pnpm --filter sync-server run soak");
    expect(unit).toBeGreaterThan(-1);
    expect(soak).toBeGreaterThan(unit);
  });
});
