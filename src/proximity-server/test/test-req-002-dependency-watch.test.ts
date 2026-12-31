import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

/** The text of each top-level job in a workflow, keyed by job id. */
function jobs(workflow: string): Map<string, string> {
  const body = workflow.slice(workflow.indexOf("\njobs:\n") + 7);
  const found = new Map<string, string>();
  const heads = [...body.matchAll(/^ {2}([a-z0-9-]+):\n/gm)];
  heads.forEach((head, index) => found.set(head[1]!, body.slice(head.index, heads[index + 1]?.index ?? body.length)));
  return found;
}

describe("req-002-dependency-watch: dependencies stay watched and jobs stop on time", () => {
  it("AC-1: Dependabot watches npm, Actions, and Docker each week", () => {
    const config = read("../../../.github/dependabot.yml");
    expect(config).toMatch(/^version: 2$/m);
    for (const ecosystem of ["npm", "github-actions", "docker"]) {
      expect(config).toMatch(new RegExp(`package-ecosystem: "${ecosystem}"`));
    }
    expect(config.match(/interval: "weekly"/g)).toHaveLength(config.match(/package-ecosystem:/g)!.length);
    for (const folder of ["/src/proximity-server", "/deploy/shared-server", "/"]) expect(config).toContain(`"${folder}"`);
  });

  it("AC-2: every App CI job sets a timeout", () => {
    const found = jobs(read("../../../.github/workflows/app-ci.yml"));
    expect(found.size).toBeGreaterThanOrEqual(6);
    for (const [name, text] of found) expect(text, name).toMatch(/\n {4}timeout-minutes: \d+\n/);
  });
});
