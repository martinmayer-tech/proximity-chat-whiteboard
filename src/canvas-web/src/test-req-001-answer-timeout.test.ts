import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { ANSWER_TIMEOUT_MS, MAX_REBUILDS, VoiceMesh } from "./voice.ts";
import { FakeAwareness, FakePeerConnection, FakeProvider, fakeStream, installVoiceGlobals, peerState, settle } from "./voice-fakes.ts";

beforeEach(() => void vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] }));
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
  return { awareness, mesh, provider };
}

const pass = async (ms: number) => {
  vi.advanceTimersByTime(ms);
  await settle();
};
const all = () => FakePeerConnection.all;
const answersIn = (provider: FakeProvider) =>
  provider.sent.filter(({ payload }) => (payload as { data: { description?: { type: string } } }).data.description?.type === "answer");
const offer = (sdp: string) => ({ description: { type: "offer", sdp } });
const candidate = { candidate: { candidate: "candidate:1 1 udp 1 10.0.0.1 1000 typ host", sdpMid: "0", sdpMLineIndex: 0 } };

const session = (ufrag: string, extra = "") => `v=0\r\na=ice-ufrag:${ufrag}\r\na=ice-pwd:secret\r\n${extra}`;
const offersIn = (provider: FakeProvider) =>
  provider.sent.filter(({ payload }) => (payload as { data: { description?: { type: string } } }).data.description?.type === "offer");

describe("req-001-session-continuity: an offer with no answer goes out again", () => {
  it("AC-3: a silent peer gets the same offer again on the same link", async () => {
    const { mesh, provider } = await joinBeside(1, 2);
    expect(ANSWER_TIMEOUT_MS).toBe(10_000);
    await pass(ANSWER_TIMEOUT_MS - 1);
    expect(offersIn(provider)).toHaveLength(1);
    all()[0]!.localDescription = { type: "offer", sdp: "offer with candidates" };
    await pass(1);
    expect(all()).toHaveLength(1);
    expect(all()[0]!.closed).toBe(false);
    expect(offersIn(provider).at(-1)!.payload).toMatchObject({ to: 2, data: { description: { type: "offer", sdp: "offer with candidates" } } });
    await pass(ANSWER_TIMEOUT_MS);
    expect(offersIn(provider)).toHaveLength(3);
    mesh.leave();
  });

  it("AC-3: a late answer still fits its link, and the offers stop", async () => {
    const { mesh, provider } = await joinBeside(1, 2);
    await pass(ANSWER_TIMEOUT_MS + 1000);
    provider.deliver(2, { description: { type: "answer", sdp: "late" } });
    await settle();
    expect(all()).toHaveLength(1);
    expect(all()[0]!.remoteDescription).toEqual({ type: "answer", sdp: "late" });
    expect(vi.getTimerCount()).toBe(0);
    mesh.leave();
  });

  it("AC-3: an answerer repeats its answer to a repeated offer and keeps its link", async () => {
    const { mesh, provider } = await joinBeside(5, 2);
    provider.deliver(2, offer(session("abcd")));
    await settle();
    await pass(ANSWER_TIMEOUT_MS);
    for (let i = 0; i < MAX_REBUILDS + 2; i++) {
      provider.deliver(2, offer(session("abcd", "a=candidate:1 1 udp 1 10.0.0.1 1000 typ host\r\n")));
      await pass(ANSWER_TIMEOUT_MS);
    }
    expect(all()).toHaveLength(1);
    expect(all()[0]!.closed).toBe(false);
    expect(answersIn(provider)).toHaveLength(MAX_REBUILDS + 3);
    provider.deliver(2, offer(session("efgh")));
    await settle();
    expect(all()).toHaveLength(2);
    mesh.leave();
  });

  it("AC-3: a flood of the same offer gets no flood of answers", async () => {
    const { mesh, provider } = await joinBeside(5, 2);
    for (let i = 0; i < 300; i++) {
      provider.deliver(2, offer(session("abcd")));
      await pass(16);
    }
    expect(answersIn(provider)).toHaveLength(1);
    expect(all()).toHaveLength(1);
    mesh.leave();
  });

  it("AC-3: a repeated offer keeps its link when the browser reorders the stored description", async () => {
    const { mesh, provider } = await joinBeside(5, 2);
    provider.deliver(2, offer("v=0\r\na=ice-pwd:secret\r\na=ice-ufrag:abcd\r\n"));
    await settle();
    all()[0]!.remoteDescription = { type: "offer", sdp: session("abcd") };
    await pass(ANSWER_TIMEOUT_MS);
    provider.deliver(2, offer("v=0\r\na=ice-pwd:secret\r\na=ice-ufrag:abcd\r\n"));
    await settle();
    expect(all()).toHaveLength(1);
    expect(answersIn(provider)).toHaveLength(2);
    mesh.leave();
  });

  it("AC-3: an answer in time keeps the link and leaves no timer", async () => {
    const { mesh, provider } = await joinBeside(1, 2);
    provider.deliver(2, { description: { type: "answer", sdp: "answer" } });
    await settle();
    expect(vi.getTimerCount()).toBe(0);
    await pass(ANSWER_TIMEOUT_MS * 2);
    expect(offersIn(provider)).toHaveLength(1);
    expect(all()[0]!.closed).toBe(false);
    mesh.leave();
  });

  it("AC-3: a peer that left before the timeout gets no new link", async () => {
    const { awareness, mesh } = await joinBeside(1, 2);
    awareness.setRemote(2, null);
    expect(vi.getTimerCount()).toBe(0);
    await pass(ANSWER_TIMEOUT_MS);
    expect(all()).toHaveLength(1);
    mesh.leave();
  });

  it.each(["leave", "destroy"] as const)("AC-3: %s clears the answer timer", async (end) => {
    const { mesh } = await joinBeside(1, 2);
    expect(vi.getTimerCount()).toBe(1);
    mesh[end]();
    expect(vi.getTimerCount()).toBe(0);
    await pass(ANSWER_TIMEOUT_MS);
    expect(all()).toHaveLength(1);
  });
});

describe("req-001-session-continuity: a closed link sends and applies nothing", () => {
  /** Makes one step of each later connection wait until the test releases it. */
  function hold(step: "setRemoteDescription" | "createAnswer" | "setLocalDescription") {
    let release = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    class HeldConnection extends FakePeerConnection {
      override async setRemoteDescription(description: RTCSessionDescriptionInit) {
        if (step === "setRemoteDescription") await gate;
        return super.setRemoteDescription(description);
      }
      override async createAnswer() {
        if (step === "createAnswer") await gate;
        return super.createAnswer();
      }
      override async setLocalDescription(description: RTCSessionDescriptionInit) {
        if (step === "setLocalDescription") await gate;
        return super.setLocalDescription(description);
      }
    }
    vi.stubGlobal("RTCPeerConnection", HeldConnection);
    return () => release();
  }

  /** Runs one offer up to the held step, closes the link there, then lets the step finish. */
  async function closeDuring(step: Parameters<typeof hold>[0]) {
    const { awareness, mesh, provider } = await joinBeside(5, 2);
    mesh.setLinkCap(0);
    const release = hold(step);
    mesh.setLinkCap(5);
    provider.deliver(2, candidate);
    provider.deliver(2, offer("first"));
    await settle();
    const link = all().at(-1)!;
    expect(link.closed).toBe(false);
    awareness.setRemote(2, null);
    expect(link.closed).toBe(true);
    release();
    await settle();
    mesh.leave();
    return { link, provider };
  }

  it.each(["setRemoteDescription", "createAnswer", "setLocalDescription"] as const)("AC-3: a link that closes during %s sends no answer", async (step) => {
    const { provider } = await closeDuring(step);
    expect(answersIn(provider)).toHaveLength(0);
  });

  it("AC-3: a link that closes before its description lands applies no queued candidate", async () => {
    const { link } = await closeDuring("setRemoteDescription");
    expect(link.candidates).toHaveLength(0);
  });
});
