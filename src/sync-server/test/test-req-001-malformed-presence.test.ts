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

describe("req-001-malformed-presence: a malformed state drops quietly", () => {
  it("AC-2 and AC-3: the server drops a primitive state and keeps the connection", async () => {
    harness = await startAgentHarness();
    const sender = await joinPeer(harness, await harness.issuer.token("user-ada"));
    const watcher = await joinPeer(harness, await harness.issuer.token("user-carol"));
    peers.push(sender, watcher);
    sender.provider.awareness?.setLocalState(5 as unknown as Record<string, unknown>);
    await pause(300);
    expect(watcher.states().get(sender.doc.clientID)).toBeUndefined();
    sender.provider.awareness?.setLocalState({ cursor: { x: 4, y: 2 } });
    expect(await waitFor(() => watcher.states().get(sender.doc.clientID)?.cursor !== undefined, 2000)).toBe(true);
    expect(watcher.states().get(sender.doc.clientID)?.cursor).toEqual({ x: 4, y: 2 });
    expect(sender.closes).toEqual([]);
  });
});
