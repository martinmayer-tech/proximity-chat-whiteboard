import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

/** The response codes of one operation in `openapi.yaml`, read up to the next operation. */
function codesOf(operationId: string): string[] {
  const spec = readFileSync(new URL("../docs/openapi.yaml", import.meta.url), "utf8");
  const start = spec.indexOf(`operationId: ${operationId}`);
  const next = spec.indexOf("operationId:", start + 1);
  const block = spec.slice(start, next === -1 ? undefined : next);
  return [...block.matchAll(/^\s+"(\d{3})":/gm)].map((match) => match[1] ?? "");
}

describe("req-004-spec-415: the spec lists 415 on note writes", () => {
  it("AC-1: note writes list 415", () => {
    expect(codesOf("createNote")).toContain("415");
    expect(codesOf("updateNote")).toContain("415");
  });

  it("AC-2: a wrong media type answers 415", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const { token } = await harness.issue(ada, "write");
    const response = await fetch(`${harness.base}/api/v1/boards/alpha/notes`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "text/plain" },
      body: "{}",
    });
    expect(response.status).toBe(415);
  });
});
