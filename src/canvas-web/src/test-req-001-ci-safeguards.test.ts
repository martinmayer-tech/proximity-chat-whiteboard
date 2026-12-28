import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");
const app = () => read(".github/workflows/app-ci.yml");

/** The text of one job, up to the next job. */
function job(workflow: string, name: string): string {
  const start = workflow.indexOf(`\n  ${name}:\n`);
  if (start < 0) return "";
  const rest = workflow.slice(start + 1);
  const end = rest.slice(1).search(/\n {2}(?:#|[a-z0-9-]+:\n)/);
  return end < 0 ? rest : rest.slice(0, end + 2);
}

/** The values that the scan lets through, as patterns. */
const allowed = () => [...read(".github/gitleaks.toml").matchAll(/^ {2}'''(.+)''',$/gm)].map((match) => new RegExp(match[1]!));
const jwt = (payload: object, signature: string) =>
  [{ alg: "HS256" }, payload].map((part) => Buffer.from(JSON.stringify(part)).toString("base64url")).join(".") + `.${signature}`;

describe("req-001-ci-safeguards: libraries and secrets", () => {
  it("AC-1: CI fails at a high or critical advisory, dev tools included", () => {
    expect(job(app(), "audit")).toMatch(/\n +- run: pnpm audit --audit-level=high\n/);
  });

  it("AC-2: the scan covers the whole history, hides values, and has no network", () => {
    const text = job(app(), "secrets");
    expect(text).toMatch(/fetch-depth: 0/);
    expect(text).toMatch(/ghcr\.io\/gitleaks\/gitleaks:v[\d.]+@sha256:[0-9a-f]{64} git \/repo/);
    for (const flag of ["--network none", '"$PWD:/repo:ro"', "--redact", '--log-opts="HEAD"']) expect(text).toContain(flag);
    expect(text).not.toMatch(/continue-on-error|\|\| true|--exit-code/);
  });

  it("AC-3: the scan allows the made-up test token and refuses any other", () => {
    expect(allowed()).toHaveLength(3);
    const passes = (value: string) => allowed().some((pattern) => pattern.test(value));
    expect(passes(jwt({ sub: "test" }, "x".repeat(19)))).toBe(true);
    expect(passes(jwt({ sub: "ada" }, "x".repeat(43)))).toBe(false);
    expect(read(".github/gitleaks.toml")).toMatch(/^useDefault = true$/m);
    // A path rule would let a real token into a test file.
    expect(read(".github/gitleaks.toml")).not.toMatch(/^(?:paths|commits|stopwords)/m);
  });
});
