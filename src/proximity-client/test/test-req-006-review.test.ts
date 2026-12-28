import { DisconnectReason, RoomEvent } from "livekit-client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Chat, ChatEvents, ChatStatus } from "../src/chat.ts";
import type { VoiceInfo } from "../src/voice.ts";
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

const grant = { type: "audio", url: "wss://media.example.com", token: "audio-2" } as const;
const crowd = welcome({ people: [person("me", 0, { userId: "user-me", voice: "off" }), person("b", 10)] });

/** A person in voice who hears b. */
async function inVoice() {
  const page = createPage({ position: { x: 0, y: 0 } });
  const chat = await page.enter(crowd);
  const room = await page.talk(chat);
  room.peer("b");
  room.deliver("b");
  return { page, chat, room };
}

describe("req-006-proximity-sdk: a leave inside a handler", () => {
  const missed = { id: "m1", at: "", from: { kind: "person", id: "b", name: "B" }, text: "hi", position: { x: 1, y: 1 } } as const;
  const cases: [keyof ChatEvents, string][] = [
    ["status", "drop"],
    ["voice", "drop"],
    ["hearing", "drop"],
    ["error", "token"],
    ["people", "welcome"],
    ["message", "welcome"],
    ["status", "welcome"],
    ["voice", "welcome"],
  ];
  it.each(cases)("stays gone after a leave from %s on a %s", async (event, when) => {
    const { page, chat } = await inVoice();
    const leaveOn = () => {
      const late: string[] = [];
      chat.on(event, () => {
        if (chat.status !== "closed") void chat.leave();
      });
      for (const name of ["people", "message", "hearing", "voice"] as const) {
        chat.on(name, () => {
          if (chat.status === "closed") late.push(name);
        });
      }
      return late;
    };
    let late: string[] = [];
    if (when !== "welcome") late = leaveOn();
    if (when === "token") page.accessToken.mockImplementationOnce(() => Promise.reject(new Error("offline")));
    page.socket.drop(1006);
    await vi.advanceTimersByTimeAsync(500);
    if (when === "welcome") {
      late = leaveOn();
      await page.reenter(welcome({ ...crowd, peerId: "me-2", messages: [missed], voice: false }));
    }
    const { length } = page.sockets;
    await vi.advanceTimersByTimeAsync(120_000);
    for (const type of ["online", "pageshow"]) page.events.dispatchEvent(new Event(type));
    await vi.advanceTimersByTimeAsync(1000);
    expect(chat.status).toBe("closed");
    expect(chat.voice.status).toBe("off");
    expect(page.sockets).toHaveLength(length);
    expect(length).toBe(when === "welcome" ? 2 : 1);
    if (when === "welcome") expect(page.socket.closed).toBe(1000);
    expect(page.mics[0]!.stop).toHaveBeenCalled();
    expect(late).toEqual([]);
  });

  const endings: [string, (page: ReturnType<typeof createPage>, room: FakeRoom) => void][] = [
    ["a drop", (page) => page.socket.drop(1006)],
    ["a removal", (_page, room) => void room.emit(RoomEvent.Disconnected, DisconnectReason.PARTICIPANT_REMOVED)],
    ["a LiveKit shutdown", (_page, room) => void room.emit(RoomEvent.Disconnected, DisconnectReason.SERVER_SHUTDOWN)],
  ];
  it.each(endings.flatMap(([name, run]) => (["voice", "hearing"] as const).map((event) => [event, name, run] as const)))(
    "leaves voice from %s on %s, and stays out",
    async (event, _name, run) => {
      const { page, chat, room } = await inVoice();
      const errors = collect((handler) => chat.on("error", handler));
      const seen = collect<VoiceInfo>((handler) => chat.on("voice", handler));
      chat.on(event, () => chat.leaveVoice());
      run(page, room);
      await vi.advanceTimersByTimeAsync(500);
      if (page.sockets.length > 1) await page.reenter(welcome({ ...crowd, peerId: "me-2" }));
      await vi.advanceTimersByTimeAsync(60_000);
      expect(chat.voice.status).toBe("off");
      expect(seen.at(-1)!.status).toBe("off");
      expect(page.sockets.flatMap((socket) => socket.frames("audio"))).toEqual([]);
      expect(page.sockets.flatMap((socket) => socket.frames("voice")).filter(({ state }) => state === "off").length).toBeLessThanOrEqual(1);
      expect(page.sockets.slice(1).flatMap((socket) => socket.frames("voice"))).toEqual([]);
      expect(errors).toEqual([]);
    },
  );

  it("keeps a new stay that a hearing handler starts during a leave", async () => {
    const { page, chat } = await inVoice();
    const stop = chat.on("hearing", () => {
      stop();
      void chat.joinVoice().catch(() => undefined);
    });
    chat.leaveVoice();
    await settle();
    expect(chat.voice.status).toBe("joining");
    expect(page.socket.frames("voice").map(({ state }) => state)).toEqual(["live", "off", "live"]);
    page.socket.serve(grant);
    await settle();
    expect(chat.voice.status).toBe("on");
  });

  it("opens no microphone after a leave on joining, and keeps the newest mute", async () => {
    const page = createPage();
    const chat = await page.enter();
    const stop = chat.on("voice", ({ status }) => {
      if (status === "joining") chat.leaveVoice();
    });
    expect(await codeOf(chat.joinVoice())).toBe("voice-cancelled");
    expect(page.getUserMedia).not.toHaveBeenCalled();
    stop();
    await page.talk(chat);
    chat.on("voice", ({ muted }) => {
      if (!muted) chat.mute();
    });
    chat.mute();
    await chat.unmute();
    expect(chat.voice.muted).toBe(true);
    expect(page.mics[0]!.enabled).toBe(false);
    expect(page.socket.frames("voice").at(-1)).toEqual({ type: "voice", state: "muted" });
  });
});

describe("req-006-proximity-sdk: a path that died", () => {
  async function visit() {
    const page = createPage();
    const chat = await page.enter();
    const statuses = collect<ChatStatus>((handler) => chat.on("status", handler));
    return { page, chat, statuses };
  }

  it("asks after 15 quiet seconds, and is content with a pong", async () => {
    const { page, statuses } = await visit();
    await vi.advanceTimersByTimeAsync(10_000);
    page.socket.serve({ type: "left", peerId: "x" });
    await vi.advanceTimersByTimeAsync(14_999);
    expect(page.socket.frames("ping")).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);
    expect(page.socket.frames("ping")).toEqual([{ type: "ping" }]);
    await vi.advanceTimersByTimeAsync(300_000);
    expect(page.socket.frames("ping")).toHaveLength(21);
    expect(page.sockets).toHaveLength(1);
    expect(statuses).toEqual([]);
  });

  it("gives up a socket that stays silent for 10 seconds, and joins again", async () => {
    const { page, statuses } = await visit();
    page.socket.deaf = true;
    await vi.advanceTimersByTimeAsync(24_999);
    expect(statuses).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);
    expect(statuses).toEqual(["reconnecting"]);
    expect(page.sockets[0]!.closed).toBe(1000);
    await vi.advanceTimersByTimeAsync(500);
    expect(page.sockets).toHaveLength(2);
  });

  it("takes any frame as a sign of life, even one it can't read", async () => {
    const { page, statuses } = await visit();
    page.socket.deaf = true;
    await vi.advanceTimersByTimeAsync(20_000);
    page.socket.raw('{"type":"news"}');
    await vi.advanceTimersByTimeAsync(14_000);
    expect(statuses).toEqual([]);
  });

  it("checks a live socket within 3 seconds when the network returns", async () => {
    const { page, chat, statuses } = await visit();
    page.events.dispatchEvent(new Event("online"));
    expect(page.socket.frames("ping")).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(5000);
    expect(statuses).toEqual([]);
    page.socket.deaf = true;
    page.events.dispatchEvent(new Event("online"));
    await vi.advanceTimersByTimeAsync(3000);
    expect(chat.status).toBe("reconnecting");
  });

  it("asks once more when its timer ran late, because the pong may wait behind it", async () => {
    const { page, statuses } = await visit();
    page.socket.deaf = true;
    await vi.advanceTimersByTimeAsync(15_000);
    // The browser froze the page for a minute, so its timers run late.
    const clock = vi.spyOn(performance, "now").mockReturnValue(performance.now() + 60_000);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(statuses).toEqual([]);
    expect(page.socket.frames("ping")).toHaveLength(2);
    // A second miss counts, however late.
    clock.mockReturnValue(performance.now() + 120_000);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(statuses).toEqual(["reconnecting"]);
  });
});

describe("req-006-proximity-sdk: a clock that is behind", () => {
  const jwt = (iat: number, exp: number) => `h.${btoa(JSON.stringify({ iat, exp }))}.s`;

  it("renews within the token's own life, also after a failure and a new join", async () => {
    const page = createPage();
    const service = () => Date.now() / 1000 + 120;
    const [first, second] = [jwt(service(), service() + 300), jwt(service() + 1, service() + 540)];
    page.accessToken.mockReturnValue(first);
    await page.enter();
    await vi.advanceTimersByTimeAsync(100_000);
    page.socket.drop(1006);
    await vi.advanceTimersByTimeAsync(500);
    await page.reenter();
    page.accessToken.mockImplementationOnce(() => Promise.reject(new Error("offline"))).mockReturnValue(second);
    // 80% of the 199.5 seconds that are left, then 80% of the rest.
    await vi.advanceTimersByTimeAsync(159_000);
    expect(page.socket.frames("token")).toEqual([]);
    await vi.advanceTimersByTimeAsync(33_000);
    expect(page.socket.frames("token")).toEqual([{ type: "token", accessToken: second }]);
  });
});

describe("req-006-proximity-sdk: smaller findings", () => {
  it("sends the trimmed text", async () => {
    const page = createPage();
    const chat = await page.enter();
    void chat.send(`${" ".repeat(20_000)}hi\n`).catch(() => undefined);
    expect(page.socket.frames("say")).toMatchObject([{ text: "hi" }]);
  });

  async function back() {
    const page = createPage();
    const chat = await page.enter();
    await page.talk(chat);
    page.socket.drop(1012);
    await vi.advanceTimersByTimeAsync(500);
    await page.reenter();
    return { page, chat };
  }

  it("asks for audio after a silence, and for a place again only after a refusal", async () => {
    const { page, chat } = await back();
    await vi.advanceTimersByTimeAsync(10_500);
    expect(page.socket.frames("voice")).toHaveLength(1);
    expect(page.socket.frames("audio")).toHaveLength(1);
    // The service was busy with the first request, so its failure took the place back.
    page.socket.serve({ type: "refused", code: "audio-unavailable" });
    await vi.advanceTimersByTimeAsync(1000);
    expect(page.socket.frames("voice")).toHaveLength(2);
    expect(page.socket.frames("audio")).toHaveLength(1);
    page.socket.serve(grant);
    await settle();
    expect(chat.voice.status).toBe("on");
  });

  it("takes an answer that comes after the limit", async () => {
    const { page, chat } = await back();
    await vi.advanceTimersByTimeAsync(10_050);
    page.socket.serve(grant);
    await settle();
    expect(chat.voice.status).toBe("on");
    await vi.advanceTimersByTimeAsync(10_000);
    expect(page.socket.frames("audio")).toEqual([]);
  });

  it("shows LiveKit's own reconnect in the voice status, once voice is on", async () => {
    const page = createPage();
    const chat = await page.enter();
    const seen = collect<VoiceInfo>((handler) => chat.on("voice", handler));
    FakeRoom.onConnect = () => {
      FakeRoom.last.emit(RoomEvent.Reconnecting);
      FakeRoom.last.emit(RoomEvent.Reconnected);
      return Promise.resolve();
    };
    const room = await page.talk(chat);
    room.emit(RoomEvent.Reconnecting);
    room.emit(RoomEvent.Reconnected);
    chat.leaveVoice();
    room.emit(RoomEvent.Reconnecting);
    expect(seen.map(({ status }) => status)).toEqual(["joining", "on", "reconnecting", "on", "off"]);
  });

  it("ignores a move to a point past the limit", async () => {
    const page = createPage({ position: { x: 1, y: 1 } });
    const chat = await page.enter();
    await vi.advanceTimersByTimeAsync(100);
    const { length } = page.socket.frames("move");
    for (const x of [1e10, Number.NaN, Infinity]) chat.move({ x, y: 0 });
    await vi.advanceTimersByTimeAsync(100);
    expect(page.socket.frames("move")).toHaveLength(length);
    expect(chat.me.position).toEqual({ x: 1, y: 1 });
  });
});

describe("req-006-proximity-sdk: an abort of the join", () => {
  it.each(["before the start", "while the token is on its way", "before the welcome", "between two tries"])("ends everything %s", async (when) => {
    const controller = new AbortController();
    const page = createPage({ signal: controller.signal });
    const reason = new Error("the view closed");
    if (when === "before the start") controller.abort(reason);
    const joining = page.start().catch((error: unknown) => error);
    if (when !== "while the token is on its way") await settle();
    if (when === "before the welcome") page.socket.open();
    if (when === "between two tries") page.socket.drop(1006);
    const { length } = page.sockets;
    controller.abort(reason);
    expect(await joining).toMatchObject({ code: "aborted", cause: reason });
    await vi.advanceTimersByTimeAsync(60_000);
    page.events.dispatchEvent(new Event("online"));
    await settle();
    expect(page.sockets).toHaveLength(length);
    if (length > 0 && when === "before the welcome") expect(page.socket.closed).toBe(1000);
  });

  it("does nothing after the welcome", async () => {
    const controller = new AbortController();
    const page = createPage({ signal: controller.signal });
    const chat: Chat = await page.enter();
    controller.abort();
    expect(chat.status).toBe("connected");
  });
});
