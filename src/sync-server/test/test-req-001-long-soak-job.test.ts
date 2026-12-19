import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const workflow = readFileSync(new URL("../../../.github/workflows/app-ci.yml", import.meta.url), "utf8");

/** The text of one top-level job in the workflow. */
function job(name: string): string {
  const start = workflow.indexOf(`\n  ${name}:\n`);
  if (start < 0) return "";
  const rest = workflow.slice(start + 1);
  const next = rest.slice(1).search(/\n {2}[a-z-]+:\n/);
  return next < 0 ? rest : rest.slice(0, next + 1);
}

describe("req-001-long-soak-job: CI soaks a board at full load for 10 minutes", () => {
  it("AC-1: a long-soak job with PostgreSQL runs 100 clients for 600 seconds", () => {
    const longSoak = job("long-soak");
    expect(longSoak).toContain("image: postgres:16");
    expect(longSoak).toContain("TEST_DATABASE_URL: postgres://postgres@127.0.0.1:5432/postgres");
    expect(longSoak).toContain('SOAK_CLIENTS: "100"');
    expect(longSoak).toContain('SOAK_SECONDS: "600"');
    expect(longSoak).toContain("pnpm --filter sync-server run soak");
    expect(longSoak).toContain("timeout-minutes: 20");
  });

  it("the short soak stays in the unit job", () => {
    expect(job("unit")).toContain("pnpm --filter sync-server run soak");
    expect(job("unit")).not.toContain("SOAK_SECONDS");
  });
});
