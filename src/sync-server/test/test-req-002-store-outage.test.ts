import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { createFlakyStore } from "./flaky-store.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

describe("req-002-store-outage: a token store outage answers as an outage", () => {
  it("AC-1: the note routes answer 503 auth-unavailable", async () => {
    const flaky = createFlakyStore();
    harness = await startAgentHarness({ store: flaky.store });
    const ada = await harness.issuer.token("user-ada");
    const { token } = await harness.issue(ada, "write");
    flaky.setFailing(true);

    const response = await fetch(`${harness.base}/api/v1/boards/alpha/notes`, { headers: { Authorization: `Bearer ${token}` } });
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "auth-unavailable" });
  });

  it("AC-2: the WebSocket refuses with auth-unavailable", async () => {
    const flaky = createFlakyStore();
    harness = await startAgentHarness({ store: flaky.store });
    const ada = await harness.issuer.token("user-ada");
    const { token } = await harness.issue(ada, "write");
    flaky.setFailing(true);

    const reason = await harness.join("alpha", token).then(
      () => "joined",
      (err: Error) => err.message,
    );
    expect(reason).toBe("auth-unavailable");
  });
});
