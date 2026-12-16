import { afterEach, describe, expect, it, vi } from "vitest";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { parseIcePolicy, VoiceMesh } from "./voice.ts";
import { FakeAwareness, FakePeerConnection, FakeProvider, fakeStream, installVoiceGlobals, peerState, settle } from "./voice-fakes.ts";

afterEach(() => vi.unstubAllGlobals());

async function linkWith(policy: RTCIceTransportPolicy | undefined): Promise<RTCConfiguration> {
  const { microphone } = installVoiceGlobals();
  const awareness = new FakeAwareness(1);
  awareness.setLocalState({ cursor: { x: 0, y: 0 } });
  awareness.setRemote(2, peerState("peer"));
  const mesh = new VoiceMesh(new FakeProvider(awareness) as unknown as HocuspocusProvider, [], undefined, policy);
  const joined = mesh.join();
  microphone[0]!(fakeStream());
  await joined;
  await settle();
  const config = FakePeerConnection.all[0]?.config ?? {};
  mesh.leave();
  return config;
}

describe("REQ-001 relay policy", () => {
  it("AC-1 opens each peer connection with the relay policy", async () => {
    expect(parseIcePolicy("relay")).toBe("relay");
    expect((await linkWith("relay")).iceTransportPolicy).toBe("relay");
  });

  it("AC-2 keeps all paths for a missing or unknown policy", async () => {
    expect(parseIcePolicy(undefined)).toBe("all");
    expect(parseIcePolicy("RELAY ")).toBe("relay");
    expect(parseIcePolicy("nonsense")).toBe("all");
    expect((await linkWith(undefined)).iceTransportPolicy).toBe("all");
  });
});
