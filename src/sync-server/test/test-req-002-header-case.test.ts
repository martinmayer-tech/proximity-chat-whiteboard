import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

async function writer(): Promise<{ h: AgentHarness; token: string }> {
  harness = await startAgentHarness();
  const ada = await harness.issuer.token("user-ada");
  await harness.join("alpha", ada);
  const { token } = await harness.issue(ada, "write");
  return { h: harness, token };
}

describe("req-002-header-case: header values follow HTTP case rules", () => {
  it("AC-1: the JSON media type passes in any letter case", async () => {
    const { h, token } = await writer();
    const response = await fetch(`${h.base}/api/v1/boards/alpha/notes`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "Application/JSON; charset=UTF-8" },
      body: JSON.stringify({ x: 1, y: 2 }),
    });
    expect(response.status).toBe(201);
  });

  it("AC-2: the bearer scheme passes in any letter case", async () => {
    const { h, token } = await writer();
    for (const scheme of ["bearer", "BEARER"]) {
      const response = await fetch(`${h.base}/api/v1/boards/alpha/notes`, { headers: { Authorization: `${scheme} ${token}` } });
      expect(response.status, scheme).toBe(200);
    }
  });

  it("AC-3: other media types and schemes still get refused", async () => {
    const { h, token } = await writer();
    const wrongType = await fetch(`${h.base}/api/v1/boards/alpha/notes`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "text/json" },
      body: JSON.stringify({ x: 1, y: 2 }),
    });
    expect(wrongType.status).toBe(415);
    const basic = await fetch(`${h.base}/api/v1/boards/alpha/notes`, { headers: { Authorization: `Basic ${token}` } });
    expect(basic.status).toBe(401);
  });
});
