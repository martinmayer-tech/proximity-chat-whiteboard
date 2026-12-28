import { afterEach, describe, expect, it } from "vitest";
import { createProximityClient } from "../src/proximity.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { joinPeer, pause } from "./awareness-peer.ts";
import { startProximityStubs, type ProximityStubs } from "./proximity-stub.ts";

let harness: AgentHarness | undefined;
let stubs: ProximityStubs | undefined;
afterEach(async () => {
  await harness?.close();
  await stubs?.close();
  harness = undefined;
  stubs = undefined;
});

describe("req-003-agents-out-of-voice: agents never join voice", () => {
  it("AC-1: an agent token gets no ticket for the space of its board", async () => {
    stubs = await startProximityStubs();
    harness = await startAgentHarness({ proximity: createProximityClient(stubs.settings) });
    const ada = await harness.issuer.token("user-ada");
    for (const access of ["read", "write"] as const) {
      const { token } = await harness.issue(ada, access);
      const answer = await fetch(`${harness.base}/api/v1/boards/alpha/space-ticket`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      expect(answer.status).toBe(401);
      expect(await answer.json()).toEqual({ error: "unauthorised" });
    }
    expect([...stubs.keycloak.calls, ...stubs.service.calls]).toEqual([]);
  });

  it("AC-2: a call offer over the board connection reaches nobody", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const person = await joinPeer(harness, ada);
    const agent = await joinPeer(harness, (await harness.issue(ada, "read")).token);
    try {
      const offer = (to: number) => JSON.stringify({ t: "signal", to, data: { description: { type: "offer", sdp: "x" } } });
      agent.provider.sendStateless(offer(person.doc.clientID));
      person.provider.sendStateless(offer(agent.doc.clientID));
      await pause(300);
      expect([person.stateless, agent.stateless]).toEqual([[], []]);
    } finally {
      agent.leave();
      person.leave();
    }
  });
});
