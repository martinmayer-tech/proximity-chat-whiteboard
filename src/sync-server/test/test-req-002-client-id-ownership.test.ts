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

/** Alice and Carol in voice on `alpha`, and Mallory on Alice's client id. */
async function scene(): Promise<{ alice: AwarenessPeer; carol: AwarenessPeer; mallory: AwarenessPeer }> {
  harness = await startAgentHarness();
  const alice = await joinPeer(harness, await harness.issuer.token("user-alice"));
  const carol = await joinPeer(harness, await harness.issuer.token("user-carol"));
  peers.push(alice, carol);
  alice.provider.awareness?.setLocalState({ cursor: { x: 1, y: 1 }, voice });
  carol.provider.awareness?.setLocalState({ cursor: { x: 3, y: 3 }, voice });
  expect(await waitFor(() => carol.states().has(alice.doc.clientID), 2000)).toBe(true);
  const mallory = await joinPeer(harness, await harness.issuer.token("user-mallory"), alice.doc.clientID);
  peers.push(mallory);
  return { alice, carol, mallory };
}

const userOf = (state: Record<string, unknown> | undefined): unknown => (state?.user as { id?: string } | undefined)?.id;

describe("req-002-client-id-ownership: a client id stays with its first holder", () => {
  it("AC-1: a borrowed id can't change the presence", async () => {
    const { alice, carol, mallory } = await scene();
    mallory.provider.awareness?.setLocalState({ cursor: { x: 999, y: 999 }, voice });
    await pause(400);
    const seen = carol.states().get(alice.doc.clientID);
    expect(userOf(seen)).toBe("user-alice");
    expect(seen?.cursor).toEqual({ x: 1, y: 1 });
  });

  it("AC-2: a borrowed id can't clear the presence", async () => {
    const { alice, carol, mallory } = await scene();
    mallory.provider.awareness?.setLocalState({ cursor: { x: 999, y: 999 }, voice });
    await pause(200);
    mallory.provider.awareness?.setLocalState(null);
    await pause(400);
    expect(userOf(carol.states().get(alice.doc.clientID))).toBe("user-alice");
  });

  it("AC-3: a borrowed id can't sign signals", async () => {
    const { alice, carol, mallory } = await scene();
    mallory.provider.awareness?.setLocalState({ cursor: { x: 999, y: 999 }, voice });
    await pause(200);
    mallory.provider.sendStateless(JSON.stringify({ t: "signal", to: carol.doc.clientID, data: { description: { type: "offer", sdp: "x" } } }));
    await pause(400);
    const fromAlice = carol.signals.filter((payload) => (JSON.parse(payload) as { from?: number }).from === alice.doc.clientID);
    expect(fromAlice).toEqual([]);
  });
});
