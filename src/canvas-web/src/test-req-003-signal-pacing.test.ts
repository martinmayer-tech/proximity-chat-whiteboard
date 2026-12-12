import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { createSignalPacer } from "./signal-pacer.ts";
import { VoiceMesh } from "./voice.ts";
import { FakeAwareness, FakePeerConnection, FakeProvider, fakeStream, installVoiceGlobals, peerState, settle } from "./voice-fakes.ts";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** The most sends in any 1000 ms window that starts at a send. */
function busiestSecond(times: number[]): number {
  return Math.max(...times.map((start) => times.filter((time) => time >= start && time < start + 1000).length));
}

describe("req-003-signal-pacing: signals keep under the relay cap", () => {
  it("AC-1: a burst stays under the relay cap", () => {
    const times: number[] = [];
    const pacer = createSignalPacer(() => times.push(Date.now()));
    const start = Date.now();
    for (let i = 0; i < 96; i++) pacer.push(String(i));
    vi.advanceTimersByTime(2500);
    expect(times).toHaveLength(96);
    expect(busiestSecond(times)).toBeLessThanOrEqual(50);
    expect(times.at(-1)! - start).toBeLessThanOrEqual(2500);
  });

  it("AC-2: every signal leaves in order", () => {
    const sent: string[] = [];
    const pacer = createSignalPacer((payload) => sent.push(payload));
    const queued = Array.from({ length: 96 }, (_, i) => String(i));
    for (const payload of queued) pacer.push(payload);
    vi.advanceTimersByTime(5000);
    expect(sent).toEqual(queued);
  });

  it("AC-3: a leave clears the queue", async () => {
    const { microphone } = installVoiceGlobals();
    const awareness = new FakeAwareness(1);
    awareness.setLocalState({ cursor: { x: 0, y: 0 } });
    for (let peer = 2; peer <= 9; peer++) awareness.setRemote(peer, peerState(`peer-${peer}`, peer * 10));
    const provider = new FakeProvider(awareness);
    const mesh = new VoiceMesh(provider as unknown as HocuspocusProvider, []);
    const joined = mesh.join();
    microphone[0]!(fakeStream());
    await joined;
    await settle();
    for (const connection of FakePeerConnection.all) {
      for (let i = 0; i < 3; i++) connection.onicecandidate?.({ candidate: { toJSON: () => ({ candidate: `c${i}`, sdpMid: "0", sdpMLineIndex: 0 }) } });
    }
    const before = provider.sent.length;
    expect(before).toBeLessThan(32);
    mesh.leave();
    vi.advanceTimersByTime(5000);
    expect(provider.sent).toHaveLength(before);
  });
});
