import { afterEach, describe, expect, it, vi } from "vitest";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { VoiceMesh } from "./voice.ts";
import { FakeAwareness, FakePeerConnection, FakeProvider, fakeStream, installVoiceGlobals, peerState, settle } from "./voice-fakes.ts";

afterEach(() => vi.unstubAllGlobals());

/** Joins voice as `own`, beside one peer in voice. */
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

const offersTo = (provider: FakeProvider, to: number) =>
  provider.sent.filter(({ payload }) => {
    const signal = payload as { to: number; data: { description?: { type: string } } };
    return signal.to === to && signal.data.description?.type === "offer";
  });

describe("req-002-link-rebuild: failed links rebuild", () => {
  it("AC-1: the offerer rebuilds a failed link", async () => {
    const { provider, mesh } = await joinBeside(1, 2);
    expect(offersTo(provider, 2)).toHaveLength(1);
    FakePeerConnection.all[0]!.turn("failed");
    await settle();
    expect(FakePeerConnection.all[0]!.closed).toBe(true);
    expect(FakePeerConnection.all).toHaveLength(2);
    expect(FakePeerConnection.all[1]!.closed).toBe(false);
    expect(offersTo(provider, 2)).toHaveLength(2);
    mesh.leave();
  });

  it("AC-2: the answerer takes a fresh offer", async () => {
    const { provider, mesh } = await joinBeside(5, 2);
    provider.deliver(2, { description: { type: "offer", sdp: "first" } });
    await settle();
    provider.deliver(2, { description: { type: "offer", sdp: "second" } });
    await settle();
    const [first, second] = FakePeerConnection.all;
    expect(first!.closed).toBe(true);
    expect(second!.remoteDescription).toEqual({ type: "offer", sdp: "second" });
    const answers = provider.sent.filter(({ payload }) => (payload as { data: { description?: { type: string } } }).data.description?.type === "answer");
    expect(answers).toHaveLength(2);
    mesh.leave();
  });

  it("AC-3: a rejected offer step stays handled", async () => {
    const rejections: unknown[] = [];
    const onRejection = (reason: unknown) => rejections.push(reason);
    process.on("unhandledRejection", onRejection);
    try {
      const { microphone } = installVoiceGlobals();
      FakePeerConnection.rejectOffers = true;
      const awareness = new FakeAwareness(1);
      awareness.setLocalState({ cursor: { x: 0, y: 0 } });
      awareness.setRemote(2, peerState("peer"));
      const mesh = new VoiceMesh(new FakeProvider(awareness) as unknown as HocuspocusProvider, []);
      const joined = mesh.join();
      microphone[0]!(fakeStream());
      await joined;
      await settle();
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(rejections).toEqual([]);
      expect(FakePeerConnection.all[0]!.closed).toBe(true);
      mesh.leave();
    } finally {
      process.off("unhandledRejection", onRejection);
    }
  });
});
