import { afterEach, describe, expect, it, vi } from "vitest";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { restorePresenceOnReturn } from "./presence-return.ts";
import { VoiceMesh } from "./voice.ts";
import { FakeAwareness, FakePeerConnection, FakeProvider, fakeStream, installVoiceGlobals, peerState, settle } from "./voice-fakes.ts";

afterEach(() => vi.unstubAllGlobals());

const pageshow = (persisted: boolean) => Object.assign(new Event("pageshow"), { persisted });

async function meshInVoice(page: EventTarget) {
  const { microphone } = installVoiceGlobals();
  const awareness = new FakeAwareness(1);
  awareness.setLocalState({ cursor: { x: 0, y: 0 } });
  awareness.setRemote(2, peerState("peer"));
  const provider = new FakeProvider(awareness);
  const mesh = new VoiceMesh(provider as unknown as HocuspocusProvider, [], page);
  const joined = mesh.join();
  microphone[0]!(fakeStream());
  await joined;
  await settle();
  return { awareness, provider, mesh };
}

describe("req-004-cache-return: a page back from the cache shows again", () => {
  it("AC-1: the presence returns", () => {
    const page = new EventTarget();
    const awareness = new FakeAwareness(1);
    awareness.setLocalState({ cursor: { x: 0, y: 0 } });
    restorePresenceOnReturn(awareness, page);
    awareness.setLocalState(null);
    page.dispatchEvent(pageshow(true));
    expect(awareness.getLocalState()).not.toBeNull();
    awareness.setLocalStateField("cursor", { x: 5, y: 5 });
    expect(awareness.getLocalState()?.["cursor"]).toEqual({ x: 5, y: 5 });
  });

  it("AC-2: voice returns", async () => {
    const page = new EventTarget();
    const { awareness, provider, mesh } = await meshInVoice(page);
    awareness.setLocalState(null);
    page.dispatchEvent(pageshow(true));
    await settle();
    expect(awareness.getLocalState()?.["voice"]).toMatchObject({ muted: false });
    expect(FakePeerConnection.all[0]!.closed).toBe(true);
    expect(FakePeerConnection.all[1]!.closed).toBe(false);
    const offers = provider.sent.filter(({ payload }) => (payload as { data: { description?: { type: string } } }).data.description?.type === "offer");
    expect(offers).toHaveLength(2);
    mesh.leave();
  });

  it("AC-3: a normal show changes nothing", async () => {
    const page = new EventTarget();
    const { awareness, mesh } = await meshInVoice(page);
    restorePresenceOnReturn(awareness, page);
    const state = awareness.getLocalState();
    page.dispatchEvent(pageshow(false));
    await settle();
    expect(awareness.getLocalState()).toBe(state);
    expect(FakePeerConnection.all).toHaveLength(1);
    expect(FakePeerConnection.all[0]!.closed).toBe(false);
    mesh.leave();
  });
});
