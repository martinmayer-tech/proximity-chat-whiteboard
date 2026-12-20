import { afterEach, describe, expect, it, vi } from "vitest";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { rangeGain } from "./range.ts";
import { VoiceMesh } from "./voice.ts";
import { FakeAwareness, FakePeerConnection, FakeProvider, fakeStream, installVoiceGlobals, peerState, settle } from "./voice-fakes.ts";

afterEach(() => vi.unstubAllGlobals());

type FakeAudio = { dataset: Record<string, string>; volume?: number; remove(): void; play(): Promise<void> };

/** Joins voice as an answerer beside one peer at `x`, and records each audio element the mesh makes. */
async function joinAsAnswerer(x: number) {
  const { microphone } = installVoiceGlobals();
  const audios: FakeAudio[] = [];
  vi.stubGlobal("document", {
    createElement: () => {
      const audio: FakeAudio = { dataset: {}, remove() {}, play: () => Promise.resolve(undefined) };
      audios.push(audio);
      return audio;
    },
    body: { append() {} },
  });
  const awareness = new FakeAwareness(5);
  awareness.setLocalState({ cursor: { x: 0, y: 0 } });
  awareness.setRemote(2, peerState("peer", x));
  const provider = new FakeProvider(awareness);
  const mesh = new VoiceMesh(provider as unknown as HocuspocusProvider, []);
  const joined = mesh.join();
  microphone[0]!(fakeStream());
  await joined;
  await settle();
  return { provider, mesh, audios };
}

describe("req-001-rebuild-gain: a rebuilt link plays at its range gain", () => {
  it("AC-1: a fresh offer rebuilds the link with its gain and no awareness change", async () => {
    const { provider, mesh, audios } = await joinAsAnswerer(1500);
    provider.deliver(2, { description: { type: "offer", sdp: "first" } });
    await settle();
    provider.deliver(2, { description: { type: "offer", sdp: "second" } });
    await settle();
    expect(FakePeerConnection.all.map((connection) => connection.closed)).toEqual([true, false]);
    expect(audios).toHaveLength(2);
    expect(audios[1]!.volume).toBe(rangeGain(1500));
    mesh.leave();
  });

  it("AC-2: a first offer opens a link with its gain", async () => {
    const { provider, mesh, audios } = await joinAsAnswerer(2200);
    expect(audios).toHaveLength(0);
    provider.deliver(2, { description: { type: "offer", sdp: "first" } });
    await settle();
    expect(audios).toHaveLength(1);
    expect(audios[0]!.volume).toBe(rangeGain(2200));
    mesh.leave();
  });
});
