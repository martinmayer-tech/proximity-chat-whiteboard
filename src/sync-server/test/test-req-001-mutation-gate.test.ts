import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const packages = ["agent-mcp", "board-model", "canvas-web", "proximity-client", "proximity-model", "proximity-server", "sync-server"];

interface StrykerConfig {
  testRunner: string;
  coverageAnalysis: string;
  mutate: string[];
  thresholds: { break: number };
}

describe("req-001-mutation-gate: each package runs Stryker with a floor", () => {
  for (const name of packages) {
    it(`AC-1: ${name} has a Stryker config with a break threshold and a mutation script`, () => {
      const config = JSON.parse(read(`../../${name}/stryker.config.json`)) as StrykerConfig;
      expect(config.testRunner).toBe("vitest");
      expect(config.coverageAnalysis).toBe("perTest");
      expect(config.mutate.some((glob) => glob.startsWith("src/"))).toBe(true);
      expect(config.thresholds.break).toBeGreaterThan(0);
      const manifest = JSON.parse(read(`../../${name}/package.json`)) as { scripts: Record<string, string> };
      expect(manifest.scripts.mutation).toContain("stryker run");
    });
  }

  it("AC-1: CI runs a mutation leg per package, and sync-server runs nightly", () => {
    const ci = read("../../../.github/workflows/app-ci.yml");
    expect(ci).toMatch(/\n {2}mutation:\n/);
    expect(ci).toMatch(/package: \[ agent-mcp, board-model, canvas-web, proximity-client, proximity-model, proximity-server \]/);
    expect(ci).toMatch(/mutation:[\s\S]*?timeout-minutes: 30/);
    expect(ci).toContain("run mutation");
    const nightly = read("../../../.github/workflows/mutation-nightly.yml");
    expect(nightly).toContain("schedule:");
    expect(nightly).toContain("timeout-minutes: 180");
    expect(nightly).toContain("pnpm --filter sync-server run mutation");
  });
});
