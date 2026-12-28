import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { liveAddress, type ChatStatus } from "../src/chat.ts";
import type { ChatError } from "../src/errors.ts";
import { codeOf, collect, createPage } from "./harness.ts";
import { person, settle, welcome } from "./fake-socket.ts";

const jwt = (seconds: number, id = "a") => `h.${Buffer.from(JSON.stringify({ exp: Date.now() / 1000 + seconds, id })).toString("base64url")}.s`;

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(1);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("req-006-proximity-sdk: the address", () => {
  it.each([
    ["https://chat.example.com", "wss://chat.example.com/api/v1/spaces/a:b/live"],
    ["http://127.0.0.1:1300/", "ws://127.0.0.1:1300/api/v1/spaces/a:b/live"],
    ["https://example.com/chat//", "wss://example.com/chat/api/v1/spaces/a:b/live"],
    ["wss://chat.example.com?x=1#y", "wss://chat.example.com/api/v1/spaces/a:b/live"],
  ])("turns %s into %s", (url, address) => {
    expect(liveAddress(url, "a:b")).toBe(address);
  });

  it.each(["", "a/b", ".a", "a b", "x".repeat(129), "é", "a/../b"])("refuses the space %j", async (space) => {
    const page = createPage({ space });
    expect(await codeOf(page.start())).toBe("invalid-space");
    expect(page.sockets).toHaveLength(0);
  });

  it.each(["chat.example.com", "ftp://chat.example.com", "javascript:alert(1)"])("refuses the address %s", async (url) => {
    expect(await codeOf(createPage({ url }).start())).toBe("invalid-url");
  });

  it("reports an address that the browser refuses", async () => {
    const page = createPage();
    page.parts.createSocket = () => {
      throw new DOMException("insecure", "SecurityError");
    };
    expect(await codeOf(page.start())).toBe("invalid-url");
  });
});

describe("req-006-proximity-sdk: the join", () => {
  it("sends the token, the ticket, and the position in the first frame, and never in the address", async () => {
    const page = createPage({ ticket: () => Promise.resolve("ticket-1"), position: { x: 3, y: 4 } });
    const joining = page.start();
    await settle();
    expect(page.socket.sent).toEqual([]);
    page.socket.open();
    expect(page.socket.address).toBe("wss://chat.example.com/api/v1/spaces/floor-2/live");
    expect(page.socket.sent).toEqual([{ type: "join", accessToken: "first", ticket: "ticket-1", position: { x: 3, y: 4 } }]);
    page.socket.serve(welcome({ people: [person("me", 3, { userId: "user-me" }), person("b", 9)] }));
    const chat = await joining;
    expect(chat.status).toBe("connected");
    expect(chat.me).toMatchObject({ peerId: "me", position: { x: 3, y: 4 } });
    expect(chat.people.map(({ peerId }) => peerId)).toEqual(["me", "b"]);
    expect(chat.maxLength).toBe(10);
    expect(chat.distances.close).toBe(1200);
    expect(chat.debug).toBeUndefined();
  });

  it("leaves out the ticket and the position that the app didn't give", async () => {
    const page = createPage();
    await page.enter();
    expect(page.socket.sent).toEqual([{ type: "join", accessToken: "first" }]);
  });

  it("ignores frames before the welcome", async () => {
    const page = createPage();
    const joining = page.start();
    await settle();
    page.socket.open();
    page.socket.serve({ type: "left", peerId: "x" });
    page.socket.serve(welcome());
    expect((await joining).people).toHaveLength(1);
  });

  it.each([
    ["accessToken", "token-failed"],
    ["ticket", "ticket-failed"],
  ])("rejects when %s() fails, and holds the cause", async (name, code) => {
    const cause = new Error("signed out");
    const page = createPage({ [name]: () => Promise.reject(cause) });
    const error = await page.start().catch((failure: ChatError) => failure);
    expect(error).toMatchObject({ name: "ChatError", message: code, code, cause });
    expect(page.sockets).toHaveLength(0);
  });

  it("gives up as unreachable after five tries that never got a welcome", async () => {
    const page = createPage();
    const code = codeOf(page.start());
    for (const wait of [500, 1000, 2000, 4000, 0]) {
      await settle();
      page.socket.drop(1006);
      await vi.advanceTimersByTimeAsync(wait);
    }
    expect(await code).toBe("unreachable");
    expect(page.sockets).toHaveLength(5);
  });

  it("drops a socket that never answers, and tries again", async () => {
    const page = createPage();
    const joining = page.start();
    await settle();
    page.socket.open();
    await vi.advanceTimersByTimeAsync(14_999);
    expect(page.socket.closed).toBeNull();
    await vi.advanceTimersByTimeAsync(1);
    expect(page.sockets[0]!.closed).toBe(1000);
    await vi.advanceTimersByTimeAsync(500);
    expect(page.sockets).toHaveLength(2);
    page.socket.open();
    page.socket.serve(welcome());
    await joining;
    await vi.advanceTimersByTimeAsync(20_000);
    expect(page.sockets).toHaveLength(2);
  });
});

describe("req-006-proximity-sdk: the close codes", () => {
  it.each([
    [4400, "", "bad-frame"],
    [4403, "origin", "origin-not-allowed"],
    [4403, "app", "unknown-app"],
    [4403, "removed", "removed"],
    [4409, "", "space-full"],
    [4429, "", "too-many-connections"],
  ])("stops on %i %s with %s", async (close, reason, code) => {
    const page = createPage();
    const chat = await page.enter();
    const statuses = collect<ChatStatus>((handler) => chat.on("status", handler));
    const errors = collect<ChatError>((handler) => chat.on("error", handler));
    page.socket.drop(close, reason);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(page.sockets).toHaveLength(1);
    expect(chat.status).toBe("closed");
    expect(statuses).toEqual(["closed"]);
    expect(errors.map((error) => error.code)).toEqual([code]);
    expect(await codeOf(chat.send("hi"))).toBe("not-connected");
    chat.move({ x: 1, y: 1 });
  });

  it.each([
    [4401, "", "unauthorised"],
    [4403, "ticket", "ticket-refused"],
  ])("tries %i %s once more with fresh credentials, then stops", async (close, reason, code) => {
    let count = 0;
    const page = createPage({ accessToken: () => `token-${++count}`, ticket: () => `ticket-${count}` });
    const joining = codeOf(page.start());
    await settle();
    page.socket.drop(close, reason);
    await settle();
    expect(page.sockets).toHaveLength(2);
    page.socket.open();
    expect(page.socket.sent[0]).toMatchObject({ accessToken: "token-2", ticket: "ticket-2" });
    page.socket.drop(close, reason);
    await settle();
    expect(await joining).toBe(code);
    expect(page.sockets).toHaveLength(2);
  });

  it("allows one more try again once a connection proved healthy", async () => {
    const page = createPage();
    const chat = await page.enter();
    for (const peerId of ["me-2", "me-3"]) {
      await vi.advanceTimersByTimeAsync(5000);
      page.socket.drop(4401);
      await page.reenter(welcome({ peerId }));
    }
    expect(chat.status).toBe("connected");
    page.socket.drop(4401);
    expect(chat.status).toBe("closed");
  });

  it.each([1006, 1012, 1013, 4408])("joins again after %i with a growing wait and the newest position", async (close) => {
    let count = 0;
    const page = createPage({ accessToken: () => `token-${++count}` });
    const chat = await page.enter();
    page.socket.drop(close);
    expect(chat.status).toBe("reconnecting");
    chat.move({ x: 8, y: 9 });
    await vi.advanceTimersByTimeAsync(499);
    expect(page.sockets).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    page.socket.drop(close);
    await vi.advanceTimersByTimeAsync(999);
    expect(page.sockets).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(1);
    await page.reenter();
    expect(page.socket.sent[0]).toEqual({ type: "join", accessToken: "token-3", position: { x: 8, y: 9 } });
    expect(chat.status).toBe("connected");
    expect(chat.me).toMatchObject({ peerId: "me-2", position: { x: 8, y: 9 } });
  });

  it("waits half as long at the lowest random value, and 30 seconds at most", async () => {
    const page = createPage();
    await page.enter();
    vi.mocked(Math.random).mockReturnValue(0);
    page.socket.drop(1006);
    await vi.advanceTimersByTimeAsync(250);
    expect(page.sockets).toHaveLength(2);
    for (let i = 0; i < 10; i++) {
      page.socket.drop(1006);
      await vi.advanceTimersByTimeAsync(15_000);
      expect(page.sockets).toHaveLength(3 + i);
    }
  });

  it("starts again with a short wait after a healthy connection", async () => {
    const page = createPage();
    await page.enter();
    page.socket.drop(1006);
    await vi.advanceTimersByTimeAsync(500);
    await page.reenter();
    await vi.advanceTimersByTimeAsync(5000);
    page.socket.drop(1006);
    await vi.advanceTimersByTimeAsync(500);
    expect(page.sockets).toHaveLength(3);
  });

  it("keeps trying while the token source fails, and tells the app", async () => {
    const page = createPage();
    const chat = await page.enter();
    const errors = collect<ChatError>((handler) => chat.on("error", handler));
    page.accessToken.mockImplementationOnce(() => Promise.reject(new Error("offline")));
    page.socket.drop(1006);
    await vi.advanceTimersByTimeAsync(500);
    expect(errors.map(({ code }) => code)).toEqual(["token-failed"]);
    expect(page.sockets).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1000);
    await page.reenter();
    expect(chat.status).toBe("connected");
  });

  it("joins at once when the network returns, and only while it waits", async () => {
    const page = createPage();
    await page.enter();
    page.events.dispatchEvent(new Event("online"));
    await settle();
    expect(page.sockets).toHaveLength(1);
    page.socket.drop(1006);
    page.events.dispatchEvent(new Event("online"));
    await settle();
    expect(page.sockets).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(2000);
    expect(page.sockets).toHaveLength(2);
  });

  it("closes before the page is cached, and joins again when it returns", async () => {
    const page = createPage();
    const chat = await page.enter();
    page.events.dispatchEvent(new Event("pageshow"));
    page.events.dispatchEvent(new Event("pagehide"));
    expect(page.socket.closed).toBe(1000);
    expect(chat.status).toBe("reconnecting");
    page.socket.drop(1000);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(page.sockets).toHaveLength(1);
    page.events.dispatchEvent(new Event("pageshow"));
    await page.reenter();
    expect(page.sockets).toHaveLength(2);
    expect(chat.status).toBe("connected");
  });
});

describe("req-006-proximity-sdk: token renewal", () => {
  it("sends the next token at 80% of the life of the current one", async () => {
    const page = createPage();
    const [first, second] = [jwt(100, "a"), jwt(180, "b")];
    page.accessToken.mockReturnValueOnce(first).mockReturnValueOnce(Promise.resolve(second)).mockReturnValue(second);
    await page.enter();
    await vi.advanceTimersByTimeAsync(79_900);
    expect(page.socket.frames("token")).toEqual([]);
    await vi.advanceTimersByTimeAsync(200);
    expect(page.socket.frames("token")).toEqual([{ type: "token", accessToken: second }]);
    await vi.advanceTimersByTimeAsync(79_000);
    expect(page.accessToken).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1500);
    expect(page.accessToken).toHaveBeenCalledTimes(3);
    // The same token again says nothing new, so no frame goes out.
    expect(page.socket.frames("token")).toHaveLength(1);
  });

  it("asks again after a failure, and stops at the end of the token", async () => {
    const page = createPage();
    page.accessToken.mockReturnValueOnce(jwt(10));
    await page.enter();
    page.accessToken.mockImplementation(() => Promise.reject(new Error("offline")));
    await vi.advanceTimersByTimeAsync(8100);
    expect(page.accessToken).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1600);
    expect(page.accessToken).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(2000);
    const calls = page.accessToken.mock.calls.length;
    await vi.advanceTimersByTimeAsync(60_000);
    expect(page.accessToken).toHaveBeenCalledTimes(calls);
    expect(page.socket.frames("token")).toEqual([]);
  });

  it("plans nothing for a token with no end, and survives an end that is far away", async () => {
    for (const token of ["opaque", jwt(60 * 60 * 24 * 365)]) {
      const page = createPage({ accessToken: vi.fn(() => token) });
      await page.enter();
      await vi.advanceTimersByTimeAsync(60_000);
      expect(page.socket.frames("token")).toEqual([]);
      expect(page.sockets).toHaveLength(1);
    }
  });

  it("drops a renewal that arrives after the socket went away", async () => {
    const page = createPage();
    page.accessToken.mockReturnValueOnce(jwt(10));
    await page.enter();
    let give: (token: string) => void = () => undefined;
    page.accessToken.mockReturnValueOnce(new Promise((resolve) => (give = resolve)));
    await vi.advanceTimersByTimeAsync(8100);
    page.socket.drop(1006);
    await vi.advanceTimersByTimeAsync(500);
    await page.reenter();
    give(jwt(100, "late"));
    await settle();
    expect(page.sockets.flatMap((socket) => socket.frames("token"))).toEqual([]);
  });
});

describe("req-006-proximity-sdk: leaving", () => {
  it("closes the socket, says so once, and stays gone", async () => {
    const page = createPage();
    const chat = await page.enter();
    const statuses = collect<ChatStatus>((handler) => chat.on("status", handler));
    const errors = collect<ChatError>((handler) => chat.on("error", handler));
    await chat.leave();
    await chat.leave();
    page.socket.serve({ type: "left", peerId: "me" });
    for (const type of ["online", "pagehide", "pageshow"]) page.events.dispatchEvent(new Event(type));
    await vi.advanceTimersByTimeAsync(60_000);
    expect(page.sockets).toHaveLength(1);
    expect(page.socket.closed).toBe(1000);
    expect(statuses).toEqual(["closed"]);
    expect(errors).toEqual([]);
  });

  it("opens no socket when the page leaves while the token is on its way", async () => {
    const page = createPage();
    const chat = await page.enter();
    let give: (token: string) => void = () => undefined;
    page.accessToken.mockReturnValueOnce(new Promise((resolve) => (give = resolve)));
    page.socket.drop(1006);
    await vi.advanceTimersByTimeAsync(500);
    await chat.leave();
    give("late");
    await settle();
    expect(page.sockets).toHaveLength(1);
  });
});
