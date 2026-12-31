import { DisconnectReason, RoomEvent } from "livekit-client";
import type { Person } from "proximity-model";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Chat, JoinOptions } from "../src/chat.ts";
import type { ChatError } from "../src/errors.ts";
import type { VoiceInfo } from "../src/voice.ts";
import { FakeStream, FakeTrack } from "./fake-audio.ts";
import { FakeRoom } from "./fake-livekit.ts";
import { person, settle, welcome } from "./fake-socket.ts";
import { codeOf, collect, createPage } from "./harness.ts";

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(1);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

/** A page at x = 0, among the given people. */
async function visit(others: Person[] = [], options: Partial<JoinOptions> = {}, more: Partial<ReturnType<typeof welcome>> = {}) {
  const page = createPage({ position: { x: 0, y: 0 }, ...options });
  const chat = await page.enter(welcome({ people: [person("me", 0, { userId: "user-me", voice: "off" }), ...others], ...more }));
  return { page, chat };
}

const grant = { type: "audio", url: "wss://media.example.com", token: "audio-2" } as const;
const states = (chat: Chat) => collect<VoiceInfo>((handler) => chat.on("voice", handler));
const errors = (chat: Chat) => collect<ChatError>((handler) => chat.on("error", handler));

describe("req-006-proximity-sdk: the voice join", () => {
  it("loads LiveKit and opens the microphone on a voice join only", async () => {
    const { page, chat } = await visit([person("b", 10)]);
    chat.move({ x: 1, y: 1 });
    void chat.send("hi").catch(() => undefined);
    chat.mute();
    chat.leaveVoice();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(page.loadLiveKit).not.toHaveBeenCalled();
    expect(page.getUserMedia).not.toHaveBeenCalled();
    expect(page.contexts).toHaveLength(0);
    await page.talk(chat);
    expect(page.loadLiveKit).toHaveBeenCalled();
  });

  it("takes a place, connects, sets who may hear, and only then publishes", async () => {
    const { page, chat } = await visit([person("b", 10), person("far", 5000)]);
    const seen = states(chat);
    expect(chat.voice).toEqual({ status: "off", muted: false, available: true });
    const joined = chat.joinVoice();
    await settle();
    expect(page.getUserMedia).toHaveBeenCalledWith({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    expect(page.socket.frames("voice")).toEqual([{ type: "voice", state: "live" }]);
    page.socket.serve(grant);
    await joined;
    const room = FakeRoom.last;
    expect(room.options).toEqual({ stopLocalTrackOnUnpublish: false, disconnectOnPageLeave: false });
    expect(room.address).toEqual([grant.url, grant.token, { autoSubscribe: false }]);
    expect(room.calls).toEqual(["connect", "allow false", "publish"]);
    expect(room.allowlists).toEqual([["b"]]);
    expect(room.published).toMatchObject({ mutedAtPublish: false, options: { source: "microphone", audioPreset: { maxBitrate: 24_000 } } });
    // Both stay on by default, and an explicit value here would turn one off by mistake.
    expect(Object.keys(room.published!.options as object).sort()).toEqual(["audioPreset", "source"]);
    expect(room.published!.track.mic).toBe(page.mics[0]);
    expect(seen).toEqual([
      { status: "joining", muted: false, available: true },
      { status: "on", muted: false, available: true },
    ]);
  });

  it("takes the microphone settings of the app", async () => {
    const { page, chat } = await visit([], { microphone: { echoCancellation: false, deviceId: "usb" } });
    await page.talk(chat);
    expect(page.getUserMedia).toHaveBeenCalledWith({
      audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true, deviceId: "usb" },
    });
  });

  it("joins muted with a silent track", async () => {
    const { page, chat } = await visit();
    const room = await page.talk(chat, true);
    expect(page.mics[0]!.enabled).toBe(false);
    expect(room.published!.mutedAtPublish).toBe(true);
    expect(page.socket.frames("voice")).toEqual([{ type: "voice", state: "muted" }]);
    expect(chat.voice).toMatchObject({ status: "on", muted: true });
  });

  it("mutes and unmutes the track, LiveKit, and the service", async () => {
    const { page, chat } = await visit();
    const room = await page.talk(chat);
    const { track } = room.published!;
    chat.mute();
    chat.mute();
    expect(page.mics[0]!.enabled).toBe(false);
    expect(track.muted).toBe(true);
    await chat.unmute();
    expect(page.mics[0]!.enabled).toBe(true);
    expect(track.muted).toBe(false);
    await chat.joinVoice();
    await chat.joinVoice({ muted: true });
    expect(chat.voice.muted).toBe(true);
    expect(page.socket.frames("voice").map(({ state }) => state)).toEqual(["live", "muted", "live", "muted"]);
    expect(page.getUserMedia).toHaveBeenCalledTimes(1);
  });

  it("joins voice from unmute, and shares one join between two calls", async () => {
    const { page, chat } = await visit();
    const both = Promise.all([chat.unmute(), chat.joinVoice()]);
    await settle();
    page.socket.serve(grant);
    page.socket.serve(grant);
    await both;
    expect(FakeRoom.all).toHaveLength(1);
    expect(page.mics).toHaveLength(1);
  });

  it("keeps a mute from before the microphone opened", async () => {
    const { page, chat } = await visit();
    const joined = chat.joinVoice();
    chat.mute();
    await settle();
    expect(page.socket.frames("voice")).toEqual([{ type: "voice", state: "muted" }]);
    page.socket.serve(grant);
    await joined;
    expect(FakeRoom.last.published!.mutedAtPublish).toBe(true);
  });

  it.each([
    ["NotAllowedError", "microphone-blocked"],
    ["SecurityError", "microphone-blocked"],
    ["NotFoundError", "microphone-missing"],
  ])("fails a join on %s with %s, and stays off", async (name, code) => {
    const { page, chat } = await visit();
    const seen = errors(chat);
    page.getUserMedia.mockRejectedValueOnce(Object.assign(new Error(name), { name }));
    expect(await codeOf(chat.unmute())).toBe(code);
    expect(chat.voice.status).toBe("off");
    expect(page.socket.frames("voice")).toEqual([]);
    expect(page.contexts[0]!.close).toHaveBeenCalled();
    expect(seen).toEqual([]);
    await page.talk(chat);
    expect(chat.voice.status).toBe("on");
  });

  it("fails on a page with no microphone access at all, and on a stream with no track", async () => {
    const { page, chat } = await visit();
    page.getUserMedia.mockImplementationOnce(() => {
      throw new TypeError("mediaDevices is undefined");
    });
    expect(await codeOf(chat.joinVoice())).toBe("microphone-missing");
    page.getUserMedia.mockResolvedValueOnce(new FakeStream([]));
    expect(await codeOf(chat.joinVoice())).toBe("microphone-missing");
  });

  it("stops the track when the person leaves during the prompt", async () => {
    const { page, chat } = await visit();
    let give: (stream: unknown) => void = () => undefined;
    page.getUserMedia.mockReturnValueOnce(new Promise((resolve) => (give = resolve)));
    const joined = codeOf(chat.joinVoice());
    await settle();
    chat.leaveVoice();
    expect(await joined).toBe("voice-cancelled");
    const mic = new FakeTrack();
    give(new FakeStream([mic]));
    await settle();
    expect(mic.stop).toHaveBeenCalled();
    expect(page.socket.frames("voice")).toEqual([]);
    expect(chat.voice.status).toBe("off");
  });

  it("refuses a join with no audio in the service, or no connection", async () => {
    const without = await visit([], {}, { voice: false });
    expect(without.chat.voice.available).toBe(false);
    expect(await codeOf(without.chat.joinVoice())).toBe("no-voice");
    const { page, chat } = await visit();
    page.socket.drop(1006);
    expect(await codeOf(chat.joinVoice())).toBe("not-connected");
    expect(page.getUserMedia).not.toHaveBeenCalled();
  });

  it.each([
    ["voice-full", "voice-full"],
    ["no-voice", "no-voice"],
    ["audio-unavailable", "audio-unavailable"],
    ["rate-limited", "audio-unavailable"],
  ] as const)("fails a join that the service refuses with %s", async (code, expected) => {
    const { page, chat } = await visit();
    const seen = errors(chat);
    const joined = codeOf(chat.joinVoice());
    await settle();
    page.socket.serve({ type: "refused", code });
    expect(await joined).toBe(expected);
    expect(page.mics[0]!.stop).toHaveBeenCalled();
    expect(page.socket.frames("voice").at(-1)).toEqual({ type: "voice", state: "off" });
    expect(seen).toEqual([]);
  });

  it("fails a join when no audio frame comes, LiveKit doesn't load, or the room refuses", async () => {
    const { page, chat } = await visit();
    const silent = codeOf(chat.joinVoice());
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await silent).toBe("audio-unavailable");

    page.loadLiveKit.mockRejectedValue(new Error("offline"));
    const unloaded = codeOf(page.talk(chat));
    await vi.advanceTimersByTimeAsync(9000);
    expect(await unloaded).toBe("audio-unavailable");

    page.loadLiveKit.mockReset();
    page.loadLiveKit.mockImplementation(() => Promise.resolve(page.livekit));
    FakeRoom.onConnect = () => Promise.reject(new Error("NotAllowed"));
    expect(await codeOf(page.talk(chat))).toBe("audio-unavailable");
    expect(FakeRoom.last.disconnect).toHaveBeenCalledWith(false);
    expect(chat.voice.status).toBe("off");
  });

  it("lets go of everything on a leave", async () => {
    const { page, chat } = await visit([person("b", 10)]);
    const room = await page.talk(chat);
    room.peer("b");
    room.deliver("b");
    expect(chat.hearing).toEqual(["b"]);
    chat.leaveVoice();
    expect(room.disconnect).toHaveBeenCalledWith(false);
    expect(page.mics[0]!.stop).toHaveBeenCalled();
    expect(page.contexts[0]!.close).toHaveBeenCalled();
    expect(page.socket.frames("voice").at(-1)).toEqual({ type: "voice", state: "off" });
    expect(chat.hearing).toEqual([]);
    expect(chat.voice).toEqual({ status: "off", muted: false, available: true });
    // Late news from the old room changes nothing.
    room.deliver("b");
    room.emit(RoomEvent.Disconnected, DisconnectReason.CLIENT_INITIATED);
    page.socket.serve(grant);
    await vi.advanceTimersByTimeAsync(20_000);
    expect(FakeRoom.all).toHaveLength(1);
    expect(chat.hearing).toEqual([]);
  });

  it("gives up a room that connects after the person left", async () => {
    const { page, chat } = await visit();
    let connect: () => void = () => undefined;
    FakeRoom.onConnect = () => new Promise((resolve) => (connect = resolve));
    const joined = codeOf(chat.joinVoice());
    await settle();
    page.socket.serve(grant);
    await settle();
    await chat.leave();
    connect();
    await settle();
    expect(await joined).toBe("voice-cancelled");
    expect(FakeRoom.last.calls).toEqual(["connect"]);
    expect(FakeRoom.last.disconnect).toHaveBeenCalled();
    expect(chat.voice.status).toBe("off");
  });
});

describe("req-006-proximity-sdk: who hears whom", () => {
  it("lets in only peers with voice on, within close, who are other people", async () => {
    const { page, chat } = await visit([
      person("near", 10),
      person("edge", 1200),
      person("muted", 20, { voice: "muted" }),
      person("off", 10, { voice: "off" }),
      person("beyond", 1201),
      person("nowhere", null),
      person("own-tab", 10, { userId: "user-me" }),
    ]);
    const room = await page.talk(chat);
    expect(room.allowlists).toEqual([["edge", "muted", "near"]]);
  });

  it("changes the allowlist only when it differs, ten times a second at most", async () => {
    const { page, chat } = await visit([person("b", 10)]);
    const room = await page.talk(chat);
    await vi.advanceTimersByTimeAsync(200);
    for (const x of [20, 30, 5000, 40]) page.socket.serve({ type: "moved", moves: [{ peerId: "b", position: { x, y: 0 } }] });
    await vi.advanceTimersByTimeAsync(200);
    expect(room.allowlists).toEqual([["b"]]);
    page.socket.serve({ type: "moved", moves: [{ peerId: "b", position: { x: 5000, y: 0 } }] });
    page.socket.serve({ type: "joined", person: person("c", 1) });
    expect(room.allowlists).toEqual([["b"], []]);
    await vi.advanceTimersByTimeAsync(100);
    expect(room.allowlists).toEqual([["b"], [], ["c"]]);
  });

  it("subscribes to the nearest voices in range, and keeps an open one up to close", async () => {
    const { page, chat } = await visit([person("a", 900), person("b", 10), person("c", 20)], {}, { nearest: 2 });
    const room = await page.talk(chat);
    const [a, b, c] = [room.peer("a"), room.peer("b"), room.peer("c")];
    expect(a.setSubscribed).not.toHaveBeenCalled();
    expect(b.setSubscribed.mock.calls).toEqual([[true]]);
    expect(c.setSubscribed.mock.calls).toEqual([[true]]);
    page.socket.serve({ type: "moved", moves: [{ peerId: "b", position: { x: 1100, y: 0 } }] });
    await vi.advanceTimersByTimeAsync(200);
    // b is past silence but still open, so the nearer a takes its place.
    expect(a.setSubscribed.mock.calls).toEqual([[true]]);
    expect(b.setSubscribed.mock.calls).toEqual([[true], [false]]);
    page.socket.serve({ type: "moved", moves: [{ peerId: "a", position: { x: 1150, y: 0 } }] });
    await vi.advanceTimersByTimeAsync(200);
    expect(a.setSubscribed).toHaveBeenCalledTimes(1);
    page.socket.serve({ type: "moved", moves: [{ peerId: "a", position: { x: 1201, y: 0 } }] });
    await vi.advanceTimersByTimeAsync(200);
    expect(a.setSubscribed).toHaveBeenLastCalledWith(false);
  });

  it("finds the voices that were there first, and the new publications after a LiveKit reconnect", async () => {
    const { page, chat } = await visit([person("b", 10)]);
    const joined = chat.joinVoice();
    await settle();
    FakeRoom.onConnect = () => Promise.resolve(void FakeRoom.last.peer("b"));
    page.socket.serve(grant);
    await joined;
    const room = FakeRoom.last;
    const first = room.remoteParticipants.get("b")!.trackPublications.get("mic")!;
    expect(first.setSubscribed.mock.calls).toEqual([[true]]);
    const mic = room.published!.track.mic;
    const second = room.peer("b");
    room.emit(RoomEvent.Reconnected);
    expect(second.setSubscribed.mock.calls).toEqual([[true]]);
    expect(mic.stop).not.toHaveBeenCalled();
    expect(FakeRoom.all).toHaveLength(1);
  });

  it("takes one voice of a person, and stays with it until it goes", async () => {
    const { page, chat } = await visit([person("b", 10), person("c", 20)]);
    const room = await page.talk(chat);
    const first = room.peer("b");
    const other = room.peer("c");
    const second = room.extra("b", "second");
    const third = room.extra("b", "third");
    chat.move({ x: 1, y: 0 });
    await vi.advanceTimersByTimeAsync(200);
    expect(first.setSubscribed.mock.calls).toEqual([[true]]);
    expect(second.setSubscribed).not.toHaveBeenCalled();
    expect(third.setSubscribed).not.toHaveBeenCalled();
    room.unpublish("b", "mic");
    // The newest one is the live one, when a reconnect left an old one behind.
    expect(third.setSubscribed.mock.calls).toEqual([[true]]);
    expect(second.setSubscribed).not.toHaveBeenCalled();
    room.unpublish("b", "second");
    expect(third.setSubscribed).toHaveBeenCalledTimes(1);
    expect(other.setSubscribed.mock.calls).toEqual([[true]]);
    page.socket.serve({ type: "moved", moves: [{ peerId: "b", position: { x: 5000, y: 0 } }] });
    await vi.advanceTimersByTimeAsync(200);
    expect(third.setSubscribed.mock.calls).toEqual([[true], [false]]);
  });

  it("takes only sound from a microphone", async () => {
    const { page, chat } = await visit([person("b", 10)]);
    const room = await page.talk(chat);
    const mic = room.peer("b");
    room.unpublish("b", "mic");
    const picture = room.extra("b", "picture", { kind: "video" });
    const screen = room.extra("b", "screen", { source: "screen_share_audio" });
    const back = room.extra("b", "mic");
    expect(picture.setSubscribed).not.toHaveBeenCalled();
    expect(screen.setSubscribed).not.toHaveBeenCalled();
    expect(back.setSubscribed.mock.calls).toEqual([[true]]);
    expect(mic.setSubscribed.mock.calls).toEqual([[true]]);
  });

  it("plays each track that arrives, and tells the app who plays", async () => {
    const { page, chat } = await visit([person("b", 750), person("c", 10)], { debug: true });
    const seen = collect<readonly string[]>((handler) => chat.on("hearing", handler));
    const room = await page.talk(chat);
    room.peer("b");
    room.peer("c");
    const old = room.deliver("b");
    const fresh = room.deliver("b");
    room.emit(RoomEvent.TrackUnsubscribed, { mediaStreamTrack: old }, undefined, { identity: "b" });
    room.deliver("c");
    expect(chat.hearing).toEqual(["b", "c"]);
    expect(chat.debug!.targets()).toEqual({
      listener: { x: 0, y: 0, z: 0 },
      voices: [
        { peerId: "b", gain: 0.5, x: 750, y: 0, z: 0 },
        { peerId: "c", gain: 1, x: 10, y: 0, z: 0 },
      ],
    });
    room.emit(RoomEvent.TrackUnsubscribed, { mediaStreamTrack: fresh }, undefined, { identity: "b" });
    expect(seen.at(-1)).toEqual(["c"]);
  });

  it("measures the voices for tests, and reads silence while voice is off", async () => {
    const { page, chat } = await visit([person("b", 10), person("c", 10)], { debug: true });
    const { debug } = chat;
    expect(debug!.levels()).toEqual({ left: -150, right: -150, total: -150 });
    expect(debug!.targets()).toEqual({ listener: { x: 0, y: 0, z: 0 }, voices: [] });
    expect(await debug!.stats()).toEqual([]);
    const room = await page.talk(chat);
    room.peer("b");
    room.peer("c");
    room.deliver("b");
    room.deliver("c");
    room.remoteParticipants.get("b")!.trackPublications.get("mic")!.track!.getRTCStatsReport = () =>
      Promise.resolve(new Map<string, unknown>([["x", { type: "codec" }], ["y", { type: "inbound-rtp", bytesReceived: 5, totalAudioEnergy: 0.5 }], ["z", { type: "inbound-rtp" }]]));
    expect(await debug!.stats()).toEqual([
      { peerId: "b", bytesReceived: 5, audioEnergy: 0.5 },
      { peerId: "b", bytesReceived: 0, audioEnergy: 0 },
    ]);
    expect(debug!.levels()).toEqual({ left: -150, right: -150, total: -150 });
  });
});

describe("0000129 req-001: who is talking", () => {
  /** Two others talk within range, and this person has voice on. */
  async function group() {
    const { page, chat } = await visit([person("b", 10), person("c", 10), person("far", 5000)]);
    const seen = collect<readonly string[]>((handler) => chat.on("speaking", handler));
    const room = await page.talk(chat);
    const tracks = new Map(["b", "c"].map((id) => [id, (room.peer(id), room.deliver(id))]));
    return { page, chat, seen, room, tracks };
  }

  it("names this person and the voices that play, in a fixed order, and only on a change", async () => {
    const { chat, seen, room } = await group();
    expect(chat.speaking).toEqual([]);
    room.talk({ me: true, c: true });
    room.talk({ c: true, me: true });
    room.talk({ b: true });
    room.talk({ far: true });
    room.talk({ c: false });
    expect(seen).toEqual([["c", "me"], ["b", "c", "me"], ["b", "me"]]);
    expect(chat.speaking).toEqual(["b", "me"]);
  });

  it("stops at once on a mute, and stays dark for late news", async () => {
    const { chat, seen, room } = await group();
    room.talk({ me: true, b: true });
    chat.mute();
    expect(seen).toEqual([["b", "me"], ["b"]]);
    room.talk({ me: true });
    expect(chat.speaking).toEqual(["b"]);
    room.talk({ me: false });
    await chat.unmute();
    expect(chat.speaking).toEqual(["b"]);
    room.talk({ me: true });
    expect(chat.speaking).toEqual(["b", "me"]);
  });

  it("forgets the old state of this person on a mute, so an unmute starts dark", async () => {
    const { chat, room } = await group();
    room.talk({ me: true });
    chat.mute();
    await chat.unmute();
    room.talk({ b: true });
    expect(chat.speaking).toEqual(["b"]);
  });

  it("forgets someone who went out of range while they talked", async () => {
    const { chat, seen, room, tracks } = await group();
    room.talk({ b: true, c: true });
    room.withhold("b", tracks.get("b")!);
    expect(seen).toEqual([["b", "c"], ["c"]]);
    // LiveKit sent no news of the end, since the page didn't receive the voice then.
    room.deliver("b");
    room.talk({ c: false });
    expect(chat.speaking).toEqual([]);
    room.talk({ b: true });
    expect(chat.speaking).toEqual(["b"]);
  });

  it("keeps someone whose old track goes while a newer one plays", async () => {
    const { chat, seen, room, tracks } = await group();
    room.talk({ b: true });
    room.deliver("b");
    room.withhold("b", tracks.get("b")!);
    expect(chat.speaking).toEqual(["b"]);
    expect(seen).toEqual([["b"]]);
  });

  it.each([RoomEvent.SignalReconnecting, RoomEvent.Reconnecting])("goes dark on %s, and waits for fresh news", async (event) => {
    const { chat, seen, room } = await group();
    room.talk({ me: true, b: true });
    room.emit(event);
    expect(seen.at(-1)).toEqual([]);
    room.emit(RoomEvent.Reconnected);
    room.talk({ c: true });
    expect(chat.speaking).toEqual(["c"]);
  });

  it("goes dark when the socket drops and when the person leaves voice, and tells the app once", async () => {
    const { page, chat, seen, room } = await group();
    room.talk({ b: true });
    page.socket.drop(1006);
    expect(seen).toEqual([["b"], []]);
    room.talk({ c: true });
    expect(chat.speaking).toEqual([]);
    chat.leaveVoice();
    expect(seen).toEqual([["b"], []]);
  });

  it("ends with an empty list on a leave", async () => {
    const { chat, seen, room } = await group();
    room.talk({ b: true });
    chat.leaveVoice();
    for (const event of [RoomEvent.ActiveSpeakersChanged, RoomEvent.SignalReconnecting, RoomEvent.Reconnecting]) room.emit(event);
    expect(seen).toEqual([["b"], []]);
  });

  it("tells the app nothing on a leave when nobody talked, and starts afresh after it", async () => {
    const { page, chat, seen, room } = await group();
    chat.leaveVoice();
    expect(seen).toEqual([]);
    const second = await page.talk(chat);
    expect(second).not.toBe(room);
    second.talk({ me: true });
    chat.leaveVoice();
    const third = await page.talk(chat);
    third.talk({ me: true });
    expect(seen).toEqual([["me"], [], ["me"]]);
  });

  it("ignores late news from a connection that a newer one replaced", async () => {
    const { page, chat, room } = await group();
    room.emit(RoomEvent.Disconnected, DisconnectReason.SERVER_SHUTDOWN);
    await vi.advanceTimersByTimeAsync(5000);
    page.socket.serve(grant);
    await settle();
    expect(FakeRoom.last).not.toBe(room);
    FakeRoom.last.talk({ me: true });
    for (const event of [RoomEvent.SignalReconnecting, RoomEvent.Reconnecting]) room.emit(event);
    expect(chat.speaking).toEqual(["me"]);
  });

  it("takes a mute while LiveKit still loads", async () => {
    const { page, chat } = await visit();
    page.loadLiveKit.mockReturnValue(new Promise(() => undefined));
    void chat.joinVoice().catch(() => undefined);
    await settle();
    page.socket.serve(grant);
    await settle();
    chat.mute();
    expect(chat.voice.muted).toBe(true);
    expect(chat.speaking).toEqual([]);
  });

  it("lets the app leave voice from a handler", async () => {
    const { chat, seen, room, tracks } = await group();
    room.talk({ b: true });
    chat.on("hearing", () => chat.leaveVoice());
    room.withhold("b", tracks.get("b")!);
    expect(chat.voice.status).toBe("off");
    expect(seen).toEqual([["b"], []]);
  });
});

describe("0000129 req-002: how loud each person is", () => {
  /** The node that measures the microphone, or the newest voice. */
  const meters = (page: ReturnType<typeof createPage>) => page.contexts.at(-1)!.of("analyser");

  it("measures each voice that plays, and this person, and nobody else", async () => {
    const { page, chat } = await visit([person("b", 900), person("c", 10)]);
    expect(chat.level("me")).toBe(0);
    const room = await page.talk(chat);
    room.peer("b");
    const track = room.deliver("b");
    const [own, b] = meters(page);
    own!.wave = 0.1;
    b!.wave = 10 ** (-40 / 20);
    expect(chat.level("me")).toBeCloseTo(0.75, 3);
    // The far voice reads as loud as it is at its source.
    expect(chat.level("b")).toBeCloseTo(0.25, 3);
    expect(chat.level("c")).toBe(0);
    room.withhold("b", track);
    expect(chat.level("b")).toBe(0);
    chat.leaveVoice();
    expect(chat.level("me")).toBe(0);
  });

  it("stays between 0 and 1", async () => {
    const { page, chat } = await visit();
    await page.talk(chat);
    const [own] = meters(page);
    expect(own!.fftSize).toBe(4096);
    for (const [wave, level] of [[0, 0], [0.0001, 0], [1, 1]] as const) {
      own!.wave = wave;
      expect(chat.level("me")).toBe(level);
    }
  });

  it("reads 0 for this person on a mute", async () => {
    const { page, chat } = await visit();
    await page.talk(chat);
    meters(page)[0]!.wave = 0.1;
    chat.mute();
    expect(chat.level("me")).toBe(0);
  });

  it("measures the new microphone after the old one ended, and lets go of it on a leave", async () => {
    const { page, chat } = await visit();
    await page.talk(chat);
    const [first] = page.contexts[0]!.of("source");
    page.socket.drop(1006);
    page.mics[0]!.stop();
    await vi.advanceTimersByTimeAsync(5000);
    await page.reenter(welcome({ peerId: "me-2", people: [person("me-2", 0, { userId: "user-me", voice: "off" })] }));
    expect(first!.outputs).toEqual([]);
    const [, second] = meters(page);
    second!.wave = 0.1;
    expect(chat.level("me-2")).toBeCloseTo(0.75, 3);
    const source = page.contexts[0]!.of("source")[1]!;
    expect(source.outputs).toEqual([second]);
    chat.leaveVoice();
    expect(source.outputs).toEqual([]);
  });

  it("falls back to on and off when the browser can't measure the microphone", async () => {
    const { page, chat } = await visit();
    const { createContext } = page.parts;
    page.parts.createContext = () =>
      Object.assign(createContext(), {
        createMediaStreamSource: () => {
          throw new Error("different sample rate");
        },
      });
    const room = await page.talk(chat);
    expect(chat.voice.status).toBe("on");
    expect(chat.level("me")).toBe(0);
    room.talk({ me: true });
    expect(chat.level("me")).toBe(1);
  });
});

describe("req-006-proximity-sdk: voice after a drop", () => {
  it("comes back with the same microphone and mute, in a new room", async () => {
    const { page, chat } = await visit([person("b", 10)]);
    const first = await page.talk(chat, true);
    first.peer("b");
    first.deliver("b");
    const seen = states(chat);
    page.socket.drop(1012);
    expect(first.disconnect).toHaveBeenCalledWith(false);
    expect(chat.voice.status).toBe("reconnecting");
    expect(chat.hearing).toEqual([]);
    await vi.advanceTimersByTimeAsync(500);
    await page.reenter();
    expect(page.socket.frames("voice")).toEqual([{ type: "voice", state: "muted" }]);
    page.socket.serve(grant);
    await settle();
    expect(FakeRoom.all).toHaveLength(2);
    expect(FakeRoom.last.published!.track.mic).toBe(page.mics[0]);
    expect(FakeRoom.last.published!.mutedAtPublish).toBe(true);
    expect(page.mics[0]!.stop).not.toHaveBeenCalled();
    expect(page.contexts).toHaveLength(1);
    expect(seen.map(({ status }) => status)).toEqual(["reconnecting", "on"]);
  });

  it("finishes a join that a drop interrupted", async () => {
    const { page, chat } = await visit();
    const joined = chat.joinVoice();
    await settle();
    page.socket.drop(1006);
    expect(chat.voice.status).toBe("joining");
    await vi.advanceTimersByTimeAsync(500);
    await page.reenter();
    page.socket.serve(grant);
    await joined;
    expect(chat.voice.status).toBe("on");
  });

  it("opens a new microphone if the old one ended while the page was away", async () => {
    const { page, chat } = await visit();
    await page.talk(chat);
    const seen = errors(chat);
    page.events.dispatchEvent(new Event("pagehide"));
    page.mics[0]!.readyState = "ended";
    page.mics[0]!.dispatchEvent(new Event("ended"));
    page.events.dispatchEvent(new Event("pageshow"));
    await page.reenter();
    page.socket.serve(grant);
    await settle();
    expect(page.mics).toHaveLength(2);
    expect(FakeRoom.last.published!.track.mic).toBe(page.mics[1]);
    expect(chat.voice.status).toBe("on");
    expect(seen).toEqual([]);
  });

  it("ends voice when the microphone goes away", async () => {
    const { page, chat } = await visit();
    await page.talk(chat);
    const seen = errors(chat);
    page.mics[0]!.dispatchEvent(new Event("ended"));
    expect(seen).toMatchObject([{ code: "microphone-lost" }]);
    expect(chat.voice.status).toBe("off");
  });

  it.each(["voice-full", "no-voice"] as const)("ends voice with an error when the service has no place left: %s", async (code) => {
    const { page, chat } = await visit();
    await page.talk(chat);
    const seen = errors(chat);
    page.socket.drop(1012);
    await vi.advanceTimersByTimeAsync(500);
    await page.reenter(welcome({ peerId: "me-2", voice: code === "voice-full" }));
    if (code === "voice-full") page.socket.serve({ type: "refused", code });
    expect(seen).toMatchObject([{ code }]);
    expect(chat.voice.status).toBe("off");
  });

  it("asks for a new token when LiveKit drops for good, with a growing wait", async () => {
    const { page, chat } = await visit();
    const room = await page.talk(chat);
    room.emit(RoomEvent.Disconnected, DisconnectReason.SERVER_SHUTDOWN);
    expect(chat.voice.status).toBe("reconnecting");
    await vi.advanceTimersByTimeAsync(499);
    expect(page.socket.frames("audio")).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);
    expect(page.socket.frames("audio")).toEqual([{ type: "audio" }]);
    page.socket.serve({ type: "refused", code: "audio-unavailable" });
    await vi.advanceTimersByTimeAsync(999);
    expect(page.socket.frames("audio")).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(page.socket.frames("audio")).toHaveLength(2);
    page.socket.serve(grant);
    await settle();
    expect(chat.voice.status).toBe("on");
    expect(FakeRoom.last).not.toBe(room);
    expect(page.socket.frames("voice")).toHaveLength(1);
    FakeRoom.last.emit(RoomEvent.Disconnected, DisconnectReason.ROOM_DELETED);
    await vi.advanceTimersByTimeAsync(500);
    expect(page.socket.frames("audio")).toHaveLength(3);
  });

  it("takes its voice place again when the first token on a new socket failed", async () => {
    const { page, chat } = await visit();
    await page.talk(chat);
    page.socket.drop(1012);
    await vi.advanceTimersByTimeAsync(500);
    await page.reenter();
    page.socket.serve({ type: "refused", code: "audio-unavailable" });
    await vi.advanceTimersByTimeAsync(500);
    // The service took the place back, so an `audio` frame alone would get `no-voice`.
    expect(page.socket.frames("audio")).toEqual([]);
    expect(page.socket.frames("voice")).toHaveLength(2);
  });

  it.each([DisconnectReason.PARTICIPANT_REMOVED, DisconnectReason.DUPLICATE_IDENTITY])("stops voice after a removal from the audio (%i)", async (reason) => {
    const { page, chat } = await visit();
    const room = await page.talk(chat);
    const seen = errors(chat);
    room.emit(RoomEvent.Disconnected, reason);
    expect(chat.voice.status).toBe("reconnecting");
    await vi.advanceTimersByTimeAsync(1999);
    expect(seen).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);
    expect(seen).toMatchObject([{ code: "voice-removed" }]);
    expect(chat.voice.status).toBe("off");
    expect(page.mics[0]!.stop).toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(page.socket.frames("audio")).toEqual([]);
  });

  it("keeps voice when the removal only announced a drop of the socket", async () => {
    const { page, chat } = await visit();
    const room = await page.talk(chat);
    room.emit(RoomEvent.Disconnected, DisconnectReason.PARTICIPANT_REMOVED);
    page.socket.drop(1012);
    await vi.advanceTimersByTimeAsync(500);
    await page.reenter();
    page.socket.serve(grant);
    await vi.advanceTimersByTimeAsync(5000);
    expect(chat.voice.status).toBe("on");
  });

  it("ends voice when the service removes the person", async () => {
    const { page, chat } = await visit();
    const room = await page.talk(chat);
    page.socket.drop(4403, "removed");
    expect(room.disconnect).toHaveBeenCalled();
    expect(page.mics[0]!.stop).toHaveBeenCalled();
    expect(chat.voice.status).toBe("off");
  });

  it("sends a refused mute again, with the newest state", async () => {
    const { page, chat } = await visit();
    await page.talk(chat);
    const seen = errors(chat);
    chat.mute();
    page.socket.serve({ type: "refused", code: "rate-limited" });
    page.socket.serve({ type: "refused", code: "rate-limited" });
    await vi.advanceTimersByTimeAsync(3000);
    expect(page.socket.frames("voice").map(({ state }) => state)).toEqual(["live", "muted", "muted"]);
    await chat.unmute();
    page.socket.serve({ type: "refused", code: "rate-limited" });
    chat.leaveVoice();
    await vi.advanceTimersByTimeAsync(3000);
    expect(page.socket.frames("voice").at(-1)).toEqual({ type: "voice", state: "off" });
    expect(seen).toEqual([]);
  });

  it("passes on a refusal that voice didn't cause", async () => {
    const { page, chat } = await visit();
    await page.talk(chat);
    const seen = errors(chat);
    page.socket.serve({ type: "refused", code: "no-position" });
    expect(seen).toMatchObject([{ code: "no-position" }]);
    expect(chat.voice.status).toBe("on");
  });
});
