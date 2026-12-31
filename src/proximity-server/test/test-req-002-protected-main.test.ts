import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const url = (path: string) => new URL(`../../../${path}`, import.meta.url);
const read = (path: string) => readFileSync(url(path), "utf8");

interface Ruleset {
  target: string;
  enforcement: string;
  bypass_actors: unknown[];
  conditions: { ref_name: { include: string[]; exclude: string[] } };
  rules: { type: string; parameters?: Record<string, unknown> }[];
}
const ruleset = () => JSON.parse(read(".github/rulesets/main.json")) as Ruleset;
const rule = (type: string) => ruleset().rules.find((entry) => entry.type === type);

/** The check names of the jobs that run when a pull request opens. */
function pullRequestChecks(path: string): string[] {
  const workflow = read(path);
  const body = workflow.slice(workflow.indexOf("\njobs:\n") + 7);
  const heads = [...body.matchAll(/^ {2}([a-z0-9-]+):\n/gm)];
  return heads.flatMap((head, index) => {
    const text = body.slice(head.index, heads[index + 1]?.index ?? body.length);
    if (/\n {4}if: .*action == 'closed'/.test(text)) return [];
    const matrix = /\n {8}package: \[ (.+) \]/.exec(text)?.[1]?.split(", ");
    return matrix ? matrix.map((item) => `${head[1]!} (${item})`) : [head[1]!];
  });
}

describe("req-002-protected-main: the ruleset that the human imports", () => {
  it("AC-1: it protects main with no bypass", () => {
    expect(ruleset()).toMatchObject({ target: "branch", enforcement: "active", bypass_actors: [], conditions: { ref_name: { include: ["~DEFAULT_BRANCH"], exclude: [] } } });
    expect(rule("deletion")).toBeDefined();
    expect(rule("non_fast_forward")).toBeDefined();
    expect(rule("pull_request")?.parameters).toMatchObject({ allowed_merge_methods: ["squash"], required_approving_review_count: 0 });
  });

  it("AC-2: it requires exactly the jobs that run on each pull request", () => {
    const required = rule("required_status_checks")?.parameters?.required_status_checks as { context: string; integration_id: number }[];
    const jobs = [".github/workflows/app-ci.yml", ".github/workflows/ravintio.yml"].flatMap(pullRequestChecks);
    expect(jobs).toEqual(expect.arrayContaining(["audit", "secrets", "unit", "proximity", "mutation (proximity-client)", "shared-server", "squash-before-main"]));
    expect(required.map((check) => check.context).sort()).toEqual([...jobs].sort());
    // 15368 is GitHub Actions, so no other app can report a check by the same name.
    expect(new Set(required.map((check) => check.integration_id))).toEqual(new Set([15368]));
  });

  it("AC-3: the steps name each setting", () => {
    expect(existsSync(url(".github/rulesets/README.md"))).toBe(true);
    const steps = read(".github/rulesets/README.md");
    for (const name of ["Import a ruleset", "Secret Protection", "Push protection", "Dependabot security updates"]) expect(steps).toContain(name);
  });
});
