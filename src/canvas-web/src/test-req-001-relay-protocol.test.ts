import { afterEach, describe, expect, it, vi } from "vitest";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { VoiceMesh } from "./voice.ts";
import { FakeAwareness, FakePeerConnection, FakeProvider, fakeStream, installVoiceGlobals, peerState, settle } from "./voice-fakes.ts";

afterEach(() => vi.unstubAllGlobals());

async function statsWith(local: Record<string, unknown>) {
  const { microphone } = installVoiceGlobals();
  const awareness = new FakeAwareness(1);
  awareness.setLocalState({ cursor: { x: 0, y: 0 } });
  awareness.setRemote(2, peerState("peer"));
  const mesh = new VoiceMesh(new FakeProvider(awareness) as unknown as HocuspocusProvider, []);
  const joined = mesh.join();
  microphone[0]!(fakeStream());
  await joined;
  await settle();
  const connection = FakePeerConnection.all.at(-1)!;
  connection.report = new Map<string, unknown>([
    ["pair", { type: "candidate-pair", state: "succeeded", nominated: true, localCandidateId: "local" }],
    ["local", { type: "local-candidate", id: "local", ...local }],
  ]);
  const stats = await mesh.stats();
  mesh.leave();
  return stats[0];
}

describe("req-001-relay-protocol: voice stats report the relay protocol", () => {
  it("AC-1: a relay path reports its protocol", async () => {
    const stats = await statsWith({ candidateType: "relay", relayProtocol: "tls" });
    expect(stats?.pathType).toBe("relay");
    expect(stats?.relayProtocol).toBe("tls");
  });

  it("AC-2: a host path reports none", async () => {
    const stats = await statsWith({ candidateType: "host" });
    expect(stats?.pathType).toBe("host");
    expect(stats?.relayProtocol).toBeNull();
  });
});
