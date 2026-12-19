import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("req-002-long-relay-call: the relay suite crosses a credential expiry", () => {
  it("AC-1: the suite mints 60-second credentials, and CI caps allocations at 30 seconds", () => {
    expect(read("../playwright.turn.config.ts")).toContain('TURN_TTL_SECONDS: "60"');
    expect(read("../../../.github/workflows/app-ci.yml")).toContain("--max-allocate-lifetime=30");
    expect(read("../e2e-turn/test-req-002-long-relay-call.spec.ts")).toContain("PAST_EXPIRY_MS = 75_000");
  });
});
