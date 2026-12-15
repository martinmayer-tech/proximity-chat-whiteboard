import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { upgradeAnswer } from "./upgrade-client.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

describe("req-003-no-store-edges: no cache keeps health or refusal answers", () => {
  it("AC-1: health answers aren't cached", async () => {
    harness = await startAgentHarness();
    const response = await fetch(`${harness.base}/healthz`);
    expect(await response.text()).toBe("ok");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("AC-2: upgrade refusals aren't cached", async () => {
    harness = await startAgentHarness();
    const answer = await upgradeAnswer(harness.server.port, "/api/v1/boards/alpha/events");
    expect(answer.status).toBe(401);
    expect(answer.cache).toBe("no-store");
  });
});
