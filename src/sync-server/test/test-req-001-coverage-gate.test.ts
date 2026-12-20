import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

const packages = [
  { name: "agent-mcp", config: "vitest.config.ts" },
  { name: "board-model", config: "vitest.config.ts" },
  { name: "canvas-web", config: "vite.config.ts" },
  { name: "sync-server", config: "vitest.config.ts" },
];

describe("req-001-coverage-floor: each package measures coverage with a floor", () => {
  for (const { name, config } of packages) {
    it(`AC-1: ${name} runs V8 coverage of src with thresholds`, () => {
      const manifest = JSON.parse(read(`../../${name}/package.json`)) as {
        scripts: Record<string, string>;
        devDependencies: Record<string, string>;
      };
      expect(manifest.scripts.test).toContain("--coverage");
      expect(manifest.devDependencies["@vitest/coverage-v8"]).toBeDefined();
      const text = read(`../../${name}/${config}`);
      expect(text).toMatch(/provider:\s*"v8"/);
      expect(text).toMatch(/include:\s*\["src\/\*\*/);
      for (const metric of ["lines", "branches", "functions", "statements"]) {
        expect(text).toMatch(new RegExp(`${metric}:\\s*\\d+`));
      }
    });
  }

  it("AC-1: the CI unit job prints a text summary", () => {
    for (const { name, config } of packages) {
      expect(read(`../../${name}/${config}`)).toContain('"text-summary"');
    }
  });
});

describe("req-002-type-aware-lint: ESLint reads types", () => {
  it("AC-1: the config uses the typed rule set and makes floating promises an error", () => {
    const text = read("../../../eslint.config.js");
    expect(text).toContain("recommendedTypeChecked");
    expect(text).toContain("projectService: true");
    expect(text).toMatch(/'@typescript-eslint\/no-floating-promises':\s*'error'/);
    expect(text).toMatch(/'@typescript-eslint\/no-explicit-any':\s*'error'/);
    expect(text).toContain("disableTypeChecked");
  });
});
