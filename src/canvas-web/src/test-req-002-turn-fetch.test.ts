import { afterEach, describe, expect, it, vi } from "vitest";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { turnSource, type IceGrant } from "./turn-credentials.ts";
import { VoiceMesh } from "./voice.ts";
import { FakeAwareness, FakePeerConnection, FakeProvider, fakeStream, installVoiceGlobals, peerState, settle } from "./voice-fakes.ts";

afterEach(() => vi.unstubAllGlobals());

const STATIC: RTCIceServer[] = [{ urls: "stun:static.example:3478" }];
const MINTED: RTCIceServer[] = [{ urls: ["turn:relay.example:3478"], username: "1:ada", credential: "c2VjcmV0" }];

async function linkWith(source: (() => Promise<IceGrant | null>) | undefined): Promise<RTCConfiguration> {
  const { microphone } = installVoiceGlobals();
  const awareness = new FakeAwareness(1);
  awareness.setLocalState({ cursor: { x: 0, y: 0 } });
  awareness.setRemote(2, peerState("peer"));
  const mesh = new VoiceMesh(new FakeProvider(awareness) as unknown as HocuspocusProvider, STATIC);
  mesh.iceSource = source;
  const joined = mesh.join();
  microphone[0]!(fakeStream());
  await joined;
  await settle();
  const config = FakePeerConnection.all[0]?.config ?? {};
  mesh.leave();
  return config;
}

function answer(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("req-002-turn-fetch: the page fetches TURN credentials on voice join", () => {
  it("AC-1: fetched servers reach each peer connection", async () => {
    expect((await linkWith(() => Promise.resolve({ servers: MINTED, expiresAt: null }))).iceServers).toEqual(MINTED);
  });

  it("AC-2: a failed or empty source keeps the static servers", async () => {
    expect((await linkWith(() => Promise.reject(new Error("down")))).iceServers).toEqual(STATIC);
    expect((await linkWith(() => Promise.resolve(null))).iceServers).toEqual(STATIC);
    expect((await linkWith(undefined)).iceServers).toEqual(STATIC);
  });

  it("AC-1: the source calls the route with the sign-in token and checks the answer", async () => {
    const fetchFn = vi.fn(() => Promise.resolve(answer(200, { iceServers: MINTED, expiresAt: "2026-12-18T01:00:00Z" })));
    const source = turnSource("https://sync.example", () => Promise.resolve("person-token"), fetchFn);
    expect(await source()).toEqual({ servers: MINTED, expiresAt: Date.parse("2026-12-18T01:00:00Z") });
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://sync.example/api/v1/turn-credentials");
    expect(init.headers).toEqual({ Authorization: "Bearer person-token" });
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("AC-2: a refusal, a bad body, or a timeout gives null", async () => {
    expect(await turnSource("https://s.example", undefined, () => Promise.resolve(answer(503, { error: "turn-off" })))()).toBeNull();
    expect(await turnSource("https://s.example", undefined, () => Promise.resolve(answer(200, { iceServers: [{ urls: 5 }] })))()).toBeNull();
    const slow = (_url: string, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => init?.signal?.addEventListener("abort", () => reject(new Error("aborted"))));
    expect(await turnSource("https://s.example", undefined, slow, 20)()).toBeNull();
  });
});
