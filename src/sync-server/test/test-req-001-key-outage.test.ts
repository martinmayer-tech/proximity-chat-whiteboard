import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

async function refusal(h: AgentHarness, token: string): Promise<string> {
  return h.join("alpha", token).then(
    () => "joined",
    (err: Error) => err.message,
  );
}

describe("req-001-key-outage: a key server outage answers as an outage", () => {
  it("AC-1: the WebSocket refuses with auth-unavailable, and the token routes answer 503", async () => {
    harness = await startAgentHarness();
    harness.issuer.setDown(true);
    const ada = await harness.issuer.token("user-ada");

    expect(await refusal(harness, ada)).toBe("auth-unavailable");
    const listed = await fetch(`${harness.base}/api/v1/agent-tokens`, { headers: { Authorization: `Bearer ${ada}` } });
    expect(listed.status).toBe(503);
    expect(await listed.json()).toEqual({ error: "auth-unavailable" });

    harness.issuer.setDown(false);
    expect(await refusal(harness, ada)).toBe("joined");
  });

  it("AC-2: a bad token still answers unauthorised while the key server works", async () => {
    harness = await startAgentHarness();
    const expired = await harness.issuer.token("user-ada", Math.floor(Date.now() / 1000) - 60);

    expect(await refusal(harness, expired)).toBe("unauthorised");
    const listed = await fetch(`${harness.base}/api/v1/agent-tokens`, { headers: { Authorization: `Bearer ${expired}` } });
    expect(listed.status).toBe(401);
    expect(await listed.json()).toEqual({ error: "unauthorised" });
  });
});
