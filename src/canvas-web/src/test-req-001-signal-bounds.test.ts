import { afterEach, describe, expect, it, vi } from "vitest";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { MAX_PENDING_CANDIDATES, VoiceMesh } from "./voice.ts";
import { FakeAwareness, FakePeerConnection, FakeProvider, fakeStream, installVoiceGlobals, peerState, settle } from "./voice-fakes.ts";

afterEach(() => vi.unstubAllGlobals());

async function joinBeside(own: number, peer: number) {
  const { microphone } = installVoiceGlobals();
  const awareness = new FakeAwareness(own);
  awareness.setLocalState({ cursor: { x: 0, y: 0 } });
  awareness.setRemote(peer, peerState("peer"));
  const provider = new FakeProvider(awareness);
  const mesh = new VoiceMesh(provider as unknown as HocuspocusProvider, []);
  const joined = mesh.join();
  microphone[0]!(fakeStream());
  await joined;
  await settle();
  return { provider, mesh };
}

const candidate = (index: number) => ({ candidate: { candidate: `candidate:${index} 1 udp 1 10.0.0.1 ${1000 + index} typ host`, sdpMid: "0", sdpMLineIndex: 0 } });

describe("req-001-signal-bounds: bad signals stay bounded", () => {
  it("AC-1: the queue cap is 64", () => {
    expect(MAX_PENDING_CANDIDATES).toBe(64);
  });

  it("AC-1: the offerer applies the first answer and drops a stale second one", async () => {
    const { provider, mesh } = await joinBeside(1, 2);
    const connection = FakePeerConnection.all[0]!;
    expect(connection.signalingState).toBe("have-local-offer");
    provider.deliver(2, { description: { type: "answer", sdp: "first" } });
    await settle();
    expect(connection.remoteDescription).toEqual({ type: "answer", sdp: "first" });
    provider.deliver(2, { description: { type: "answer", sdp: "stale" } });
    await settle();
    expect(connection.remoteDescription).toEqual({ type: "answer", sdp: "first" });
    mesh.leave();
  });

  it("AC-1: an answerer drops an answer it never asked for", async () => {
    const { provider, mesh } = await joinBeside(5, 2);
    provider.deliver(2, { description: { type: "offer", sdp: "offer" } });
    await settle();
    const connection = FakePeerConnection.all[0]!;
    provider.deliver(2, { description: { type: "answer", sdp: "unasked" } });
    await settle();
    expect(connection.remoteDescription).toEqual({ type: "offer", sdp: "offer" });
    mesh.leave();
  });

  it("AC-2: a link queues 64 candidates and applies them once the answer lands", async () => {
    const { provider, mesh } = await joinBeside(1, 2);
    const connection = FakePeerConnection.all[0]!;
    for (let index = 0; index < 200; index++) provider.deliver(2, candidate(index));
    await settle();
    expect(connection.candidates).toHaveLength(0);
    provider.deliver(2, { description: { type: "answer", sdp: "answer" } });
    // Each queued candidate takes its own await, so the drain needs a macrotask turn.
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(connection.candidates).toHaveLength(64);
    expect(connection.candidates[63]).toEqual(candidate(63).candidate);
    provider.deliver(2, candidate(300));
    await settle();
    expect(connection.candidates).toHaveLength(65);
    mesh.leave();
  });
});
