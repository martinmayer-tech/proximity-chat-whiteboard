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

type Sent = { to: number; data: { candidate?: { candidate: string } | null } };

describe("req-002-pacer-drop: a closed link's queued signals never go out", () => {
  it("AC-1: dropping one peer leaves the others' signals", () => {
    const sent: string[] = [];
    const pacer = createSignalPacer((payload) => sent.push(payload), 1, 1);
    pacer.push("a", 2);
    pacer.push("b", 2);
    pacer.push("c", 3);
    pacer.push("d", 2);
    pacer.drop(2);
    vi.advanceTimersByTime(5000);
    expect(sent).toEqual(["a", "c"]);
  });

  it("AC-2: a closed link sends none of its queued signals", async () => {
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
    const [toTwo, ...others] = FakePeerConnection.all;
    for (const connection of [...others, toTwo!]) {
      const peer = FakePeerConnection.all.indexOf(connection) + 2;
      for (let i = 0; i < 6; i++) {
        connection.onicecandidate?.({ candidate: { toJSON: () => ({ candidate: `stale-${peer}-${i}`, sdpMid: "0", sdpMLineIndex: 0 }) } });
      }
    }
    toTwo!.turn("failed");
    await settle();
    vi.advanceTimersByTime(10_000);
    const stale = provider.sent
      .map(({ payload }) => payload as Sent)
      .filter((signal) => signal.to === 2 && signal.data.candidate?.candidate.startsWith("stale-"));
    expect(stale).toEqual([]);
    const othersSent = provider.sent.filter(({ payload }) => (payload as Sent).data.candidate?.candidate.startsWith("stale-3-"));
    expect(othersSent).toHaveLength(6);
    mesh.leave();
  });
});
