import { ChatError, type ChatErrorCode } from "proximity-client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TokenApiError } from "./agent-tokens.ts";
import { BoardVoice } from "./board-voice.ts";
import { FakeChat, fakeJoins, person } from "./voice-chat-fake.ts";

const settle = () => vi.advanceTimersByTimeAsync(0);

function setUp(change: { url?: string | undefined; auth?: undefined } = {}) {
  const { joins, joinSpace } = fakeJoins();
  const ticket = () => Promise.resolve("one-time");
  const accessToken = () => Promise.resolve("person");
  const auth = "auth" in change ? undefined : { accessToken, ticket, userId: "me" };
  const url = "url" in change ? change.url : "https://chat.test";
  // A random share of 1 gives each wait its full length.
  const voice = new BoardVoice({ url, space: "board:team-a", auth, debug: false }, { joinSpace, random: () => 1 });
  return { joins, voice, accessToken, ticket };
}

async function connected() {
  const all = setUp();
  all.voice.connect();
  const chat = new FakeChat();
  all.joins[0]!.resolve(chat);
  await settle();
  return { ...all, chat };
}

async function inVoice() {
  const all = await connected();
  await all.voice.join();
  return all;
}

const ticketFailed = (code: string) => new ChatError("ticket-failed", new TokenApiError(code));

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("req-002-board-voice: the page joins the board's space", () => {
  it("AC-2: joins once when told, with the board's name and no position", async () => {
    const { joins, voice, accessToken, ticket } = setUp();
    expect(joins).toHaveLength(0);
    expect(voice.view).toMatchObject({ status: "off", offered: true, ready: false, notice: null });
    voice.connect();
    voice.connect();
    expect(joins).toHaveLength(1);
    expect(joins[0]!.options).toMatchObject({ url: "https://chat.test", space: "board:team-a", accessToken, ticket, debug: false });
    // People out of voice share no place with the service (ADR-0103).
    expect(joins[0]!.options.position).toBeUndefined();
    joins[0]!.resolve(new FakeChat());
    await settle();
    expect(voice.view.ready).toBe(true);
    voice.connect();
    expect(joins).toHaveLength(1);
  });

  it("AC-3: with no sign-in, the page offers no voice and says why", async () => {
    const { joins, voice } = setUp({ auth: undefined });
    voice.connect();
    await voice.join();
    expect(joins).toHaveLength(0);
    expect(voice.view).toMatchObject({ offered: false, notice: { text: "Voice needs sign-in", error: false } });
  });

  it("AC-3: with no service in the build, the page says so", async () => {
    const { joins, voice } = setUp({ url: undefined });
    voice.connect();
    await voice.join();
    expect(joins).toHaveLength(0);
    expect(voice.view).toMatchObject({ offered: false, notice: { text: "This server has no voice service", error: false } });
  });

  it("AC-3: a server without the service, or a service without audio, reads the same", async () => {
    const off = setUp();
    off.voice.connect();
    off.joins[0]!.reject(ticketFailed("space-tickets-off"));
    await vi.advanceTimersByTimeAsync(600_000);
    expect(off.joins).toHaveLength(1);
    expect(off.voice.view).toMatchObject({ offered: false, notice: { text: "This server has no voice service" } });

    const { chat, voice } = await connected();
    chat.setVoice({ available: false });
    expect(voice.view).toMatchObject({ offered: false, notice: { text: "This server has no voice service" } });
    chat.setVoice({ available: true });
    expect(voice.view).toMatchObject({ offered: true, notice: null });
  });
});

describe("req-002-board-voice: a failed connection", () => {
  it("tries again after 5 s, then doubles the wait up to 60 s", async () => {
    const { joins, voice } = setUp();
    voice.connect();
    for (const wait of [5000, 10_000, 20_000, 40_000, 60_000, 60_000]) {
      const before = joins.length;
      joins.at(-1)!.reject(new ChatError("unreachable"));
      await vi.advanceTimersByTimeAsync(wait - 1);
      expect(joins).toHaveLength(before);
      expect(voice.view).toMatchObject({ ready: true, notice: { text: "Voice is out of reach right now", error: true } });
      await vi.advanceTimersByTimeAsync(1);
      expect(joins).toHaveLength(before + 1);
    }
    joins.at(-1)!.resolve(new FakeChat());
    await settle();
    expect(voice.view.notice).toBeNull();
  });

  it("spreads the tries of many pages over half of each wait", async () => {
    const { joins, joinSpace } = fakeJoins();
    const auth = { accessToken: () => "person", ticket: () => "one-time", userId: "me" };
    const voice = new BoardVoice({ url: "https://chat.test", space: "board:a", auth, debug: false }, { joinSpace, random: () => 0 });
    voice.connect();
    joins[0]!.reject(new ChatError("unreachable"));
    await vi.advanceTimersByTimeAsync(2499);
    expect(joins).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(joins).toHaveLength(2);
  });

  it.each<[ChatErrorCode, string]>([
    ["ticket-failed", "Voice is out of reach right now"],
    ["token-failed", "Voice is out of reach right now"],
    ["space-full", "Too many people are on this board for voice"],
    ["too-many-connections", "You have too many boards open for voice. Close a tab."],
    ["unauthorised", "The voice service refused your sign-in"],
    ["ticket-refused", "The voice service refused your sign-in"],
  ])("keeps trying after %s", async (code, text) => {
    const { joins, voice } = setUp();
    voice.connect();
    joins[0]!.reject(new ChatError(code));
    await settle();
    expect(voice.view).toMatchObject({ offered: true, ready: true, notice: { text, error: true } });
    await vi.advanceTimersByTimeAsync(5000);
    expect(joins).toHaveLength(2);
  });

  it.each<[Error, string]>([
    [new ChatError("removed"), "You no longer have voice on this board"],
    [ticketFailed("not-a-member"), "You no longer have voice on this board"],
    [new ChatError("origin-not-allowed"), "The voice service does not know this page"],
    [ticketFailed("origin-not-allowed"), "The voice service does not know this page"],
    [new ChatError("unknown-app"), "The voice service does not know this page"],
    [new ChatError("contract-mismatch"), "The voice service has changed. Reload the page."],
    [new ChatError("invalid-url"), "The address of the voice service is wrong"],
    [new ChatError("invalid-space"), "Voice is out of reach right now"],
  ])("stops for good after %s", async (error, text) => {
    const { joins, voice } = setUp();
    voice.connect();
    joins[0]!.reject(error);
    await vi.advanceTimersByTimeAsync(600_000);
    expect(joins).toHaveLength(1);
    expect(voice.view).toMatchObject({ offered: false, notice: { text, error: true } });
    voice.connect();
    await voice.join();
    expect(joins).toHaveLength(1);
  });

  it("a board that opens again during a wait does not cut the wait short", async () => {
    const { joins, voice } = setUp();
    voice.connect();
    joins[0]!.reject(new ChatError("unreachable"));
    await settle();
    voice.connect();
    expect(joins).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(5000);
    expect(joins).toHaveLength(2);
  });

  it("Join voice tries at once, starts the waits again, and then joins voice", async () => {
    const { joins, voice } = setUp();
    voice.connect();
    joins[0]!.reject(new ChatError("unreachable"));
    await vi.advanceTimersByTimeAsync(5000);
    joins[1]!.reject(new ChatError("unreachable"));
    await settle();
    void voice.join();
    expect(joins).toHaveLength(3);
    expect(voice.view).toMatchObject({ status: "joining", notice: null });
    joins[2]!.reject(new ChatError("unreachable"));
    await settle();
    expect(voice.view).toMatchObject({ status: "off", notice: { text: "Voice is out of reach right now" } });
    await vi.advanceTimersByTimeAsync(5000);
    expect(joins).toHaveLength(4);

    void voice.join();
    expect(joins).toHaveLength(4);
    const chat = new FakeChat();
    joins[3]!.resolve(chat);
    await settle();
    expect(chat.calls).toContain("joinVoice");
    expect(voice.view.status).toBe("on");
    // The waiting try must not open a second connection.
    await vi.advanceTimersByTimeAsync(600_000);
    expect(joins).toHaveLength(4);
  });

  it("a visit that ends brings a new one, with voice off", async () => {
    const { joins, voice, chat } = await inVoice();
    chat.setPeople(person("ada", { voice: "live" }));
    chat.end(new ChatError("unauthorised"));
    expect(voice.view).toMatchObject({ status: "off", people: [], notice: { text: "The voice service refused your sign-in" } });
    expect(voice.chat).toBeNull();
    await vi.advanceTimersByTimeAsync(5000);
    const next = new FakeChat();
    joins[1]!.resolve(next);
    await settle();
    // The microphone opens only on a click.
    expect(next.calls).toEqual([]);
    expect(voice.view).toMatchObject({ status: "off", ready: true, notice: { text: "The voice service refused your sign-in" } });
  });

  it("a visit that ends at once keeps the longer wait, and one of a minute starts over", async () => {
    const { joins, voice } = setUp();
    voice.connect();
    const visit = async (lasts: number) => {
      const chat = new FakeChat();
      joins.at(-1)!.resolve(chat);
      await vi.advanceTimersByTimeAsync(lasts);
      chat.end(new ChatError("unauthorised"));
    };
    await visit(0);
    await vi.advanceTimersByTimeAsync(5000);
    expect(joins).toHaveLength(2);
    await visit(59_000);
    await vi.advanceTimersByTimeAsync(9999);
    expect(joins).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(joins).toHaveLength(3);
    await visit(60_000);
    await vi.advanceTimersByTimeAsync(5000);
    expect(joins).toHaveLength(4);
  });

  it("a lost membership ends the visit even while the SDK keeps trying", async () => {
    const { joins, voice, chat } = await inVoice();
    chat.emit("error", ticketFailed("unauthorised"));
    expect(voice.view).toMatchObject({ status: "on", notice: null });
    chat.emit("error", ticketFailed("not-a-member"));
    expect(chat.calls).toContain("leave");
    expect(voice.view).toMatchObject({ status: "off", offered: false, notice: { text: "You no longer have voice on this board" } });
    await vi.advanceTimersByTimeAsync(600_000);
    expect(joins).toHaveLength(1);
  });
});

describe("req-002-board-voice: join, mute, and leave", () => {
  it("AC-1: joins voice from the current place", async () => {
    const { voice, chat } = await connected();
    voice.position.setViewCentre(() => ({ x: 5, y: 6 }));
    await voice.join();
    expect(chat.calls).toEqual(["move", "joinVoice"]);
    expect(chat.moves).toEqual([{ x: 5, y: 6 }]);
    expect(voice.view).toMatchObject({ status: "on", muted: false });
  });

  it("sends places only while in voice", async () => {
    const { voice, chat } = await connected();
    voice.position.pointer({ x: 1, y: 1 });
    expect(chat.moves).toEqual([]);
    await voice.join();
    voice.position.pointer({ x: 2, y: 2 });
    chat.setVoice({ status: "reconnecting" });
    voice.position.pointer({ x: 3, y: 3 });
    voice.leave();
    voice.position.pointer({ x: 4, y: 4 });
    expect(chat.moves).toEqual([{ x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }]);
    expect(voice.view.status).toBe("off");
  });

  it("mutes and unmutes", async () => {
    const { voice } = await inVoice();
    voice.setMuted(true);
    expect(voice.view.muted).toBe(true);
    voice.setMuted(false);
    expect(voice.view.muted).toBe(false);
  });

  it("with no place yet, joins voice without one", async () => {
    const { voice, chat } = await connected();
    await voice.join();
    expect(chat.calls).toEqual(["joinVoice"]);
    // A click while in voice changes nothing.
    await voice.join();
    expect(chat.calls).toEqual(["joinVoice"]);
  });

  it("a leave while the microphone opens shows no error afterwards", async () => {
    const { voice, chat } = await connected();
    let open: () => void = () => undefined;
    chat.voiceGate = new Promise((resolve) => (open = resolve));
    chat.voiceError = new ChatError("microphone-blocked");
    const joined = voice.join();
    await settle();
    expect(voice.view.status).toBe("joining");
    voice.leave();
    open();
    await joined;
    expect(voice.view).toMatchObject({ status: "off", notice: null });
  });

  it("a second click joins once", async () => {
    const { voice, chat } = await connected();
    await Promise.all([voice.join(), voice.join()]);
    expect(chat.calls.filter((call) => call === "joinVoice")).toHaveLength(1);
  });

  it("a leave during the connection cancels the voice join", async () => {
    const { joins, voice } = setUp();
    voice.connect();
    const joined = voice.join();
    voice.leave();
    expect(voice.view.status).toBe("off");
    const chat = new FakeChat();
    joins[0]!.resolve(chat);
    await joined;
    expect(chat.calls).toEqual([]);
  });

  it("a second join after a leave belongs to the second click", async () => {
    const { joins, voice } = setUp();
    voice.connect();
    const first = voice.join();
    voice.leave();
    const second = voice.join();
    const chat = new FakeChat();
    joins[0]!.resolve(chat);
    await Promise.all([first, second]);
    expect(chat.calls.filter((call) => call === "joinVoice")).toHaveLength(1);
    expect(voice.view.status).toBe("on");
  });

  it.each<[ChatErrorCode, string]>([
    ["microphone-blocked", "Microphone blocked"],
    ["microphone-missing", "No free microphone"],
    ["voice-full", "Voice is full right now"],
    ["audio-unavailable", "Voice has no audio right now"],
    ["not-connected", "Voice is out of reach right now"],
  ])("a voice join that fails with %s says so and stays out of voice", async (code, text) => {
    const { voice, chat } = await connected();
    chat.voiceError = new ChatError(code);
    await voice.join();
    expect(voice.view).toMatchObject({ status: "off", offered: true, ready: true, notice: { text, error: true } });
    chat.voiceError = null;
    await voice.join();
    expect(voice.view).toMatchObject({ status: "on", notice: null });
  });

  it("a cancelled voice join shows no error", async () => {
    const { voice, chat } = await connected();
    chat.voiceError = new ChatError("voice-cancelled");
    await voice.join();
    expect(voice.view).toMatchObject({ status: "off", notice: null });
  });

  it.each<[ChatErrorCode, string]>([
    ["microphone-lost", "The microphone went away"],
    ["voice-removed", "The server ended your voice"],
    ["voice-full", "Voice is full right now"],
  ])("voice that ends with %s says so", async (code, text) => {
    const { voice, chat } = await inVoice();
    chat.setVoice({ status: "off" });
    chat.emit("error", new ChatError(code));
    expect(voice.view).toMatchObject({ status: "off", notice: { text, error: true } });
  });

  it("an error that has nothing to do with voice shows nothing", async () => {
    const { voice, chat } = await inVoice();
    chat.emit("error", new ChatError("rate-limited"));
    expect(voice.view.notice).toBeNull();
  });
});

describe("req-002-board-voice: who is in voice", () => {
  it("AC-2: lists each other person once, by name, for a person out of voice", async () => {
    const { voice, chat } = await connected();
    chat.setPeople(
      person("cy", { name: "Cy" }),
      person("bo", { name: "Bo", voice: "muted" }),
      person("ada", { name: "Ada", voice: "muted" }),
      person("ada", { name: "Ada", voice: "live", peerId: "tab-2" }),
      person("ada", { name: "Ada", voice: "muted", peerId: "tab-3" }),
      person("me", { voice: "live", peerId: "tab-4" }),
    );
    expect(voice.view.people).toEqual([
      { userId: "ada", name: "Ada", muted: false },
      { userId: "bo", name: "Bo", muted: true },
    ]);
    expect(["ada", "bo", "cy", "me", "nobody"].map((id) => voice.voiceOf(id))).toEqual(["on", "muted", "off", "on", "off"]);
  });

  it("AC-2: two people with one name keep their order", async () => {
    const { voice, chat } = await connected();
    const [one, two] = [person("id-1", { name: "Ada", voice: "live" }), person("id-2", { name: "Ada", voice: "live" })];
    for (const order of [[one, two], [two, one]]) {
      chat.setPeople(...order);
      expect(voice.view.people.map(({ userId }) => userId)).toEqual(["id-1", "id-2"]);
    }
  });

  it("AC-2: a name loses its invisible characters", async () => {
    const { voice, chat } = await connected();
    chat.setPeople(person("ada", { name: "A\u200Bda\u202E", voice: "live" }));
    expect(voice.view.people[0]?.name).toBe("Ada");
  });

  it("a person who moves changes nothing for the page", async () => {
    const { voice, chat } = await connected();
    chat.setPeople(person("ada", { voice: "live" }));
    const { view } = voice;
    const changed = vi.fn();
    voice.subscribe(changed);
    for (let x = 0; x < 100; x++) chat.setPeople(person("ada", { voice: "live", position: { x, y: 0 } }));
    expect(changed).not.toHaveBeenCalled();
    expect(voice.view).toBe(view);
    chat.setPeople(person("ada", { voice: "muted" }));
    expect(changed).toHaveBeenCalledTimes(1);
    expect(voice.view).not.toBe(view);
  });

  it("a listener that unsubscribed hears nothing", async () => {
    const { voice, chat } = await connected();
    const changed = vi.fn();
    voice.subscribe(changed)();
    chat.setPeople(person("ada", { voice: "live" }));
    expect(changed).not.toHaveBeenCalled();
  });
});

describe("req-002-board-voice: an outage of the service", () => {
  it("AC-2: lists nobody while the space is away, and says so", async () => {
    const { voice, chat } = await connected();
    chat.setPeople(person("ada", { voice: "live" }));
    expect(voice.view).toMatchObject({ away: false, people: [{ userId: "ada" }] });
    chat.setStatus("reconnecting");
    expect(voice.view).toMatchObject({ status: "off", away: true, people: [] });
    expect(voice.voiceOf("ada")).toBe("off");
    chat.setStatus("connected");
    expect(voice.view).toMatchObject({ away: false, people: [{ userId: "ada" }] });
  });

  it("a failed click loses its sentence once the space is back", async () => {
    const { voice, chat } = await connected();
    chat.setStatus("reconnecting");
    chat.voiceError = new ChatError("not-connected");
    await voice.join();
    expect(voice.view.notice?.text).toBe("Voice is out of reach right now");
    chat.setStatus("connected");
    expect(voice.view.notice).toBeNull();
  });

  it("a sentence about the microphone stays when the space is back", async () => {
    const { voice, chat } = await connected();
    chat.voiceError = new ChatError("microphone-blocked");
    await voice.join();
    chat.setStatus("reconnecting");
    chat.setStatus("connected");
    expect(voice.view.notice?.text).toBe("Microphone blocked");
  });

  it.each<[ChatErrorCode, string]>([
    ["space-full", "Too many people are on this board for voice"],
    // The space is back soon, so a sentence about its reach would be false by then.
    ["bad-frame", "The server ended your voice"],
  ])("a call that ends with %s keeps its reason until the next click", async (code, text) => {
    const { joins, voice, chat } = await inVoice();
    chat.end(new ChatError(code));
    expect(voice.view.notice?.text).toBe(text);
    await vi.advanceTimersByTimeAsync(5000);
    joins[1]!.reject(new ChatError("unreachable"));
    await vi.advanceTimersByTimeAsync(10_000);
    const next = new FakeChat();
    joins[2]!.resolve(next);
    await settle();
    expect(voice.view).toMatchObject({ status: "off", ready: true, notice: { text } });
    await voice.join();
    expect(voice.view).toMatchObject({ status: "on", notice: null });
  });

  it.each(["left", "never got in"])("a visit that ends after the person %s keeps no reason", async (how) => {
    const { joins, voice, chat } = await connected();
    if (how !== "left") chat.voiceError = new ChatError("microphone-blocked");
    await voice.join();
    if (how === "left") voice.leave();
    chat.end(new ChatError("space-full"));
    await vi.advanceTimersByTimeAsync(5000);
    joins[1]!.resolve(new FakeChat());
    await settle();
    expect(voice.view.notice).toBeNull();
  });

  it("AC-1: a board that starts to draw during a call sends the centre of its view", async () => {
    const { voice, chat } = await inVoice();
    expect(chat.moves).toEqual([]);
    voice.position.setViewCentre(() => ({ x: 5, y: 6 }));
    expect(chat.moves).toEqual([{ x: 5, y: 6 }]);
  });
});

describe("req-002-board-voice: closing the board", () => {
  it("leaves the space and tries no more", async () => {
    const { joins, voice, chat } = await inVoice();
    voice.close();
    expect(chat.calls.at(-1)).toBe("leave");
    voice.connect();
    await voice.join();
    await vi.advanceTimersByTimeAsync(600_000);
    expect(joins).toHaveLength(1);
  });

  it("aborts a join that still runs, and shows no error", async () => {
    const { joins, voice } = setUp();
    voice.connect();
    const joined = voice.join();
    voice.close();
    expect(joins[0]!.options.signal?.aborted).toBe(true);
    await joined;
    await vi.advanceTimersByTimeAsync(600_000);
    expect(joins).toHaveLength(1);
    expect(voice.view).toMatchObject({ status: "off", notice: null });
  });

  it("leaves a space that let the page in too late", async () => {
    const { joins, voice } = setUp();
    voice.connect();
    const chat = new FakeChat();
    // The welcome wins the race against the abort.
    joins[0]!.resolve(chat);
    voice.close();
    await settle();
    expect(chat.calls).toEqual(["leave"]);
    expect(voice.chat).toBeNull();
  });

  it("cancels a try that still waits", async () => {
    const { joins, voice } = setUp();
    voice.connect();
    joins[0]!.reject(new ChatError("unreachable"));
    await settle();
    voice.close();
    await vi.advanceTimersByTimeAsync(600_000);
    expect(joins).toHaveLength(1);
  });
});
