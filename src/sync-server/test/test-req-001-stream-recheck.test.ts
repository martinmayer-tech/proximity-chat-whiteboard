import { afterEach, describe, expect, it } from "vitest";
import { createMemoryTokenStore, type AgentTokenStore } from "../src/token-store.ts";
import { createMemoryMembership } from "../src/membership.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { openStream } from "./stream-client.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

/**
 * A token store that, once armed, revokes a token right after a read finds it live.
 * The read still returns the live record, as a revoke between the check and the registration would.
 */
function racingTokens(): { tokens: AgentTokenStore; arm: () => void } {
  const tokens = createMemoryTokenStore();
  let armed = false;
  return {
    arm: () => (armed = true),
    tokens: {
      ...tokens,
      async get(id) {
        const record = await tokens.get(id);
        if (armed && record && record.revokedAt === null) {
          armed = false;
          await tokens.revoke(record.ownerId, id);
        }
        return record;
      },
    },
  };
}

describe("req-001-stream-recheck: a revoke during the upgrade closes the stream", () => {
  it("AC-1: a revoke during the upgrade closes the stream", async () => {
    const race = racingTokens();
    harness = await startAgentHarness({
      store: { fetch: () => Promise.resolve(null), store: () => Promise.resolve(), agentTokens: race.tokens, members: createMemoryMembership(), close: () => Promise.resolve() },
    });
    const ada = await harness.issuer.token("user-ada");
    const { token } = await harness.issue(ada, "read");
    race.arm();
    const stream = openStream(harness, token);
    const closed = await Promise.race([stream.closed, new Promise<null>((resolve) => setTimeout(() => resolve(null), 1000))]);
    expect(closed).toEqual({ code: 4401, reason: "token-revoked" });
  });

  it("AC-2: a live token keeps its stream", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const { token } = await harness.issue(ada, "read");
    const stream = openStream(harness, token);
    await stream.opened;
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(stream.socket.readyState).toBe(stream.socket.OPEN);
    expect(stream.messages[0]?.type).toBe("notes");
    stream.socket.close();
  });
});
