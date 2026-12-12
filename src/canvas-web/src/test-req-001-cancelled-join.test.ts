import { afterEach, describe, expect, it, vi } from "vitest";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { VoiceMesh } from "./voice.ts";
import { FakeAwareness, FakeProvider, fakeStream, installVoiceGlobals, settle } from "./voice-fakes.ts";

afterEach(() => vi.unstubAllGlobals());

function setUp() {
  const { microphone } = installVoiceGlobals();
  const awareness = new FakeAwareness(1);
  awareness.setLocalState({ cursor: { x: 0, y: 0 } });
  const mesh = new VoiceMesh(new FakeProvider(awareness) as unknown as HocuspocusProvider, []);
  return { microphone, awareness, mesh };
}

describe("req-001-cancelled-join: a cancelled join releases the microphone", () => {
  it("AC-1: a leave during the wait stops the new tracks", async () => {
    const { microphone, awareness, mesh } = setUp();
    const joined = mesh.join();
    mesh.leave();
    const stream = fakeStream();
    microphone[0]!(stream);
    await joined;
    expect(stream.tracks.every((track) => track.stopped)).toBe(true);
    expect(mesh.state.status).toBe("off");
    expect(awareness.getLocalState()?.["voice"] ?? null).toBeNull();
  });

  it("AC-2: a second join keeps only its own microphone", async () => {
    const { microphone, mesh } = setUp();
    const first = mesh.join();
    mesh.leave();
    const second = mesh.join();
    const secondStream = fakeStream();
    const firstStream = fakeStream();
    microphone[1]!(secondStream);
    await settle();
    microphone[0]!(firstStream);
    await Promise.all([first, second]);
    expect(firstStream.tracks.every((track) => track.stopped)).toBe(true);
    expect(secondStream.tracks.some((track) => track.stopped)).toBe(false);
    expect(mesh.state.status).toBe("on");
    mesh.leave();
    expect(secondStream.tracks.every((track) => track.stopped)).toBe(true);
  });
});
