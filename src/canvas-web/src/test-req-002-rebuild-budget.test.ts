import { afterEach, describe, expect, it, vi } from "vitest";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { MAX_REBUILDS, REBUILD_WINDOW_MS, VoiceMesh } from "./voice.ts";
import { FakeAwareness, FakePeerConnection, FakeProvider, fakeStream, installVoiceGlobals, peerState, settle } from "./voice-fakes.ts";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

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
  return { mesh, microphone, provider };
}

const open = () => FakePeerConnection.all.filter((connection) => !connection.closed);
const failLatest = async () => {
  FakePeerConnection.all.at(-1)!.turn("failed");
  await settle();
};

describe("req-002-rebuild-budget: a failing link rebuilds within a budget", () => {
  it("AC-1: the budget is 3 rebuilds in 60 s", () => {
    expect(MAX_REBUILDS).toBe(3);
    expect(REBUILD_WINDOW_MS).toBe(60_000);
  });

  it("AC-1: a link that fails 4 times gets 3 rebuilds, then waits", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
    const { mesh } = await joinBeside(1, 2);
    for (let failure = 0; failure < 4; failure++) await failLatest();
    expect(FakePeerConnection.all).toHaveLength(4);
    expect(open()).toHaveLength(0);
    vi.advanceTimersByTime(REBUILD_WINDOW_MS - 1000);
    await settle();
    expect(FakePeerConnection.all).toHaveLength(4);
    mesh.leave();
  });

  it("AC-2: once the window passes, the page opens a fresh link by itself", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
    const { mesh } = await joinBeside(1, 2);
    for (let failure = 0; failure < 4; failure++) await failLatest();
    vi.advanceTimersByTime(REBUILD_WINDOW_MS);
    await settle();
    expect(FakePeerConnection.all).toHaveLength(5);
    expect(open()).toHaveLength(1);
    mesh.leave();
  });

  it("AC-2: leaving voice cancels the pending sync", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
    const { mesh } = await joinBeside(1, 2);
    for (let failure = 0; failure < 4; failure++) await failLatest();
    mesh.leave();
    vi.advanceTimersByTime(REBUILD_WINDOW_MS);
    await settle();
    expect(FakePeerConnection.all).toHaveLength(4);
  });

  it("AC-2: a fresh join starts with a full budget", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
    const { mesh, microphone } = await joinBeside(1, 2);
    for (let failure = 0; failure < 4; failure++) await failLatest();
    mesh.leave();
    const rejoined = mesh.join();
    microphone[1]!(fakeStream());
    await rejoined;
    await settle();
    expect(FakePeerConnection.all).toHaveLength(5);
    expect(open()).toHaveLength(1);
    mesh.leave();
  });

  it("AC-1: an offer flood spends the same budget", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
    const { mesh, provider } = await joinBeside(5, 2);
    for (let offer = 0; offer < 10; offer++) {
      provider.deliver(2, { description: { type: "offer", sdp: `offer-${offer}` } });
      await settle();
    }
    expect(FakePeerConnection.all).toHaveLength(MAX_REBUILDS + 1);
    expect(open()).toHaveLength(1);
    mesh.leave();
  });
});
