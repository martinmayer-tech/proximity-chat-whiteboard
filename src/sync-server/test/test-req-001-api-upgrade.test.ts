import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { upgradeAnswer } from "./upgrade-client.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

describe("req-001-api-upgrade: upgrades under /api/ get JSON answers", () => {
  it("AC-1: the notes path refuses an upgrade", async () => {
    harness = await startAgentHarness();
    const answer = await upgradeAnswer(harness.server.port, "/api/v1/boards/alpha/notes");
    expect(answer.status).toBe(404);
    expect(JSON.parse(answer.body)).toEqual({ error: "not-found" });
  });

  it("AC-2: board sync still upgrades", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const { token } = await harness.issue(ada, "read");
    const doc = await harness.join("alpha", token);
    expect(doc).toBeDefined();
  });
});
