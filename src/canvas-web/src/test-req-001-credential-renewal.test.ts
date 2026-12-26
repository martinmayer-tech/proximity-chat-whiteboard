import { afterEach, describe, expect, it, vi } from "vitest";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import type { IceGrant } from "./turn-credentials.ts";
import { VoiceMesh } from "./voice.ts";
import { FakeAwareness, FakePeerConnection, FakeProvider, fakeStream, installVoiceGlobals, peerState, settle } from "./voice-fakes.ts";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const STATIC: RTCIceServer[] = [{ urls: "stun:static.example:3478" }];
const server = (n: number): RTCIceServer[] => [{ urls: ["turn:relay.example:3478"], username: `${n}:ada`, credential: `c${n}` }];

async function joinWith(source: () => Promise<IceGrant | null>): Promise<VoiceMesh> {
  vi.useFakeTimers({ now: 0, toFake: ["setTimeout", "clearTimeout", "Date"] });
  const { microphone } = installVoiceGlobals();
  const awareness = new FakeAwareness(1);
  awareness.setLocalState({ cursor: { x: 0, y: 0 } });
  awareness.setRemote(2, peerState("peer"));
  const provider = new FakeProvider(awareness);
  const mesh = new VoiceMesh(provider as unknown as HocuspocusProvider, STATIC);
  mesh.iceSource = source;
  const joined = mesh.join();
  microphone[0]!(fakeStream());
  await joined;
  await settle();
  // A live link has its answer, so the answer timeout leaves it alone (ADR-0092).
  provider.deliver(2, { description: { type: "answer", sdp: "answer" } });
  await settle();
  return mesh;
}

describe("req-001-credential-renewal: voice renews TURN credentials before expiry", () => {
  it("AC-1: renewal at 80 per cent of the lifetime reaches each live link", async () => {
    const source = vi.fn<() => Promise<IceGrant | null>>()
      .mockResolvedValueOnce({ servers: server(1), expiresAt: 100_000 })
      .mockResolvedValueOnce({ servers: server(2), expiresAt: 200_000 });
    const mesh = await joinWith(source);
    const link = FakePeerConnection.all.at(-1)!;
    expect(link.config.iceServers).toEqual(server(1));
    await vi.advanceTimersByTimeAsync(79_000);
    expect(source).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1_000);
    expect(source).toHaveBeenCalledTimes(2);
    expect(link.configured.at(-1)?.iceServers).toEqual(server(2));
    mesh.leave();
  });

  it("AC-2: a failed renewal keeps the old servers and tries again after 30 seconds", async () => {
    const source = vi.fn<() => Promise<IceGrant | null>>()
      .mockResolvedValueOnce({ servers: server(1), expiresAt: 200_000 })
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ servers: server(3), expiresAt: 300_000 });
    const mesh = await joinWith(source);
    const link = FakePeerConnection.all.at(-1)!;
    await vi.advanceTimersByTimeAsync(160_000);
    expect(source).toHaveBeenCalledTimes(2);
    expect(link.configured).toEqual([]);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(source).toHaveBeenCalledTimes(3);
    expect(link.configured.at(-1)?.iceServers).toEqual(server(3));
    mesh.leave();
  });

  it("AC-3: leave stops renewal", async () => {
    const source = vi.fn<() => Promise<IceGrant | null>>().mockResolvedValue({ servers: server(1), expiresAt: 100_000 });
    const mesh = await joinWith(source);
    mesh.leave();
    await vi.advanceTimersByTimeAsync(200_000);
    expect(source).toHaveBeenCalledTimes(1);
  });

  it("a grant with no expiry never renews", async () => {
    const source = vi.fn<() => Promise<IceGrant | null>>().mockResolvedValue({ servers: server(1), expiresAt: null });
    const mesh = await joinWith(source);
    await vi.advanceTimersByTimeAsync(10_000_000);
    expect(source).toHaveBeenCalledTimes(1);
    mesh.leave();
  });
});
