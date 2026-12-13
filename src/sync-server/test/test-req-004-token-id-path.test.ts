import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

describe("req-004-token-id-path: the token id path follows its spec", () => {
  it("AC-1: an uppercase id revokes the token", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const { id } = await harness.issue(ada, "write");
    expect(await harness.revoke(ada, id.toUpperCase())).toBe(204);

    const listed = await fetch(`${harness.base}/api/v1/agent-tokens`, { headers: { Authorization: `Bearer ${ada}` } });
    const { tokens } = (await listed.json()) as { tokens: Array<{ id: string; revokedAt: string | null }> };
    expect(tokens.find((token) => token.id === id)?.revokedAt).not.toBeNull();
  });

  it("AC-2: a wrong method answers 405", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const { id } = await harness.issue(ada, "write");
    for (const method of ["GET", "PATCH"]) {
      const response = await fetch(`${harness.base}/api/v1/agent-tokens/${id}`, { method, headers: { Authorization: `Bearer ${ada}` } });
      expect(response.status).toBe(405);
      expect(await response.json()).toEqual({ error: "method-not-allowed" });
    }
  });
});
