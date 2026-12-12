import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, waitFor, type AgentHarness } from "./agent-harness.ts";
import { joinPeer, pause, type AwarenessPeer } from "./awareness-peer.ts";

let harness: AgentHarness | undefined;
const peers: AwarenessPeer[] = [];

afterEach(async () => {
  for (const peer of peers.splice(0)) peer.leave();
  await harness?.close();
  harness = undefined;
});

const voice = { muted: false };
const offer = (to: number): string => JSON.stringify({ t: "signal", to, data: { description: { type: "offer", sdp: "x" } } });

/** A person in voice on `alpha`, and a read-only agent that claims voice. */
async function scene(): Promise<{ person: AwarenessPeer; agent: AwarenessPeer }> {
  harness = await startAgentHarness();
  const ada = await harness.issuer.token("user-ada");
  const person = await joinPeer(harness, ada);
  const agent = await joinPeer(harness, (await harness.issue(ada, "read")).token);
  peers.push(person, agent);
  person.provider.awareness?.setLocalState({ cursor: { x: 1, y: 1 }, voice });
  agent.provider.awareness?.setLocalState({ cursor: { x: 2, y: 2 }, voice });
  expect(await waitFor(() => person.states().has(agent.doc.clientID) && agent.states().has(person.doc.clientID), 2000)).toBe(true);
  return { person, agent };
}

describe("req-003-agents-out-of-voice: agents never join voice", () => {
  it("AC-1: the agent shows without voice", async () => {
    const { person, agent } = await scene();
    const seen = person.states().get(agent.doc.clientID);
    expect((seen?.user as { id: string }).id).toMatch(/^agent:/);
    expect(seen?.voice).toBeNull();
  });

  it("AC-2: the agent's offer stays out", async () => {
    const { person, agent } = await scene();
    agent.provider.sendStateless(offer(person.doc.clientID));
    await pause(400);
    expect(person.signals).toEqual([]);
  });

  it("AC-3: a person's offer stays out", async () => {
    const { person, agent } = await scene();
    person.provider.sendStateless(offer(agent.doc.clientID));
    await pause(400);
    expect(agent.signals).toEqual([]);
  });
});
