import type { SpaceMessage } from "proximity-model";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MESSAGE_LIMIT } from "../src/space.ts";
import { codeOf, collect, createPage } from "./harness.ts";
import { person, settle, welcome } from "./fake-socket.ts";

const message = (id: string, text = id): SpaceMessage => ({
  id,
  at: "2026-12-28T10:00:00Z",
  from: { kind: "person", id: "user-b", name: "B" },
  text,
  position: { x: 1, y: 2 },
});

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("req-006-proximity-sdk: people", () => {
  it("follows who comes, changes, moves, and goes", async () => {
    const page = createPage();
    const chat = await page.enter();
    const seen = collect((handler) => chat.on("people", handler));
    page.socket.serve({ type: "joined", person: person("b", 10) });
    page.socket.serve({ type: "joined", person: person("c", null) });
    page.socket.serve({ type: "changed", person: person("b", 10, { voice: "muted" }) });
    page.socket.serve({ type: "moved", moves: [{ peerId: "b", position: { x: 20, y: 1 } }, { peerId: "ghost", position: { x: 1, y: 1 } }] });
    expect(chat.people.map(({ peerId, voice, position }) => [peerId, voice, position])).toEqual([
      ["me", "off", null],
      ["b", "muted", { x: 20, y: 1 }],
      ["c", "live", null],
    ]);
    page.socket.serve({ type: "left", peerId: "b" });
    expect(chat.people.map(({ peerId }) => peerId)).toEqual(["me", "c"]);
    expect(seen).toHaveLength(5);
    expect(seen.at(-1)).toBe(chat.people);
  });

  it("ignores frames that it can't read", async () => {
    const page = createPage();
    const chat = await page.enter();
    const before = chat.people;
    for (const data of ["{", "null", '{"type":"news"}', '{"type":"joined"}']) page.socket.raw(data);
    expect(chat.people).toBe(before);
    expect(chat.status).toBe("connected");
  });

  it("keeps its own place over an older one from the service, and never drops itself", async () => {
    const page = createPage();
    const chat = await page.enter();
    chat.move({ x: 5, y: 6 });
    page.socket.serve({ type: "moved", moves: [{ peerId: "me", position: { x: 1, y: 1 } }] });
    page.socket.serve({ type: "changed", person: person("me", 0, { voice: "live", userId: "user-me" }) });
    page.socket.serve({ type: "left", peerId: "me" });
    expect(chat.me).toMatchObject({ position: { x: 5, y: 6 }, voice: "live" });
  });

  it("0000129: turns this person, with each move and on its own", async () => {
    const page = createPage();
    const chat = await page.enter();
    chat.face(-90);
    // Without a place there is nothing to send, but the page knows.
    expect(page.socket.frames("move")).toEqual([]);
    expect(chat.me.facing).toBe(270);
    await vi.advanceTimersByTimeAsync(50);
    chat.move({ x: 1, y: 2 });
    await vi.advanceTimersByTimeAsync(50);
    expect(page.socket.frames("move").at(-1)).toEqual({ type: "move", position: { x: 1, y: 2 }, facing: 270 });
    chat.face(NaN);
    page.socket.serve({ type: "changed", person: person("me", 0, { userId: "user-me", facing: 10 }) });
    expect(chat.me).toMatchObject({ position: { x: 1, y: 2 }, facing: 270 });
    chat.face(null);
    expect(chat.me).not.toHaveProperty("facing");
    await vi.advanceTimersByTimeAsync(50);
    expect(page.socket.frames("move").at(-1)).toEqual({ type: "move", position: { x: 1, y: 2 } });
    await chat.leave();
    chat.face(5);
    expect(chat.me).not.toHaveProperty("facing");
  });

  it("0000129: shows where others face, and sends its own facing again after a drop", async () => {
    const page = createPage({ position: { x: 1, y: 2 } });
    const chat = await page.enter();
    page.socket.serve({ type: "joined", person: person("b", 10, { facing: 45 }) });
    const facing = () => chat.people.find(({ peerId }) => peerId === "b")!.facing;
    expect(facing()).toBe(45);
    page.socket.serve({ type: "moved", moves: [{ peerId: "b", position: { x: 1, y: 1 }, facing: 50 }] });
    expect(facing()).toBe(50);
    page.socket.serve({ type: "moved", moves: [{ peerId: "b", position: { x: 1, y: 1 } }] });
    expect(facing()).toBeUndefined();
    chat.face(30);
    page.socket.drop(1006);
    await vi.advanceTimersByTimeAsync(5000);
    await page.reenter();
    await vi.advanceTimersByTimeAsync(50);
    expect(page.socket.frames("move").at(-1)).toEqual({ type: "move", position: { x: 1, y: 2 }, facing: 30 });
    expect(chat.me.facing).toBe(30);
  });

  it("still knows itself when the welcome leaves this person out", async () => {
    const chat = await createPage().enter(welcome({ people: [] }));
    expect(chat.me).toEqual({ peerId: "me", userId: "", name: "", position: null, voice: "off" });
  });

  it("sends the first move at once, then 20 a second, and always the last one", async () => {
    const page = createPage();
    const chat = await page.enter();
    const seen = collect((handler) => chat.on("people", handler));
    for (let x = 1; x <= 5; x++) chat.move({ x, y: 0 });
    expect(page.socket.frames("move")).toEqual([{ type: "move", position: { x: 1, y: 0 } }]);
    expect(chat.me.position).toEqual({ x: 5, y: 0 });
    await vi.advanceTimersByTimeAsync(49);
    expect(page.socket.frames("move")).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(page.socket.frames("move").at(-1)).toEqual({ type: "move", position: { x: 5, y: 0 } });
    await vi.advanceTimersByTimeAsync(1000);
    expect(page.socket.frames("move")).toHaveLength(2);
    expect(seen).toHaveLength(2);
    chat.move({ x: 6, y: 0 });
    expect(page.socket.frames("move")).toHaveLength(3);
  });

  it("sends no frame after it left", async () => {
    const page = createPage();
    const chat = await page.enter();
    chat.move({ x: 1, y: 0 });
    chat.move({ x: 2, y: 0 });
    const seen = collect((handler) => chat.on("people", handler));
    await chat.leave();
    await vi.advanceTimersByTimeAsync(100);
    expect(page.socket.frames("move")).toHaveLength(1);
    expect(seen).toHaveLength(0);
  });

  it("refuses a message or a join from a point that is not a place", async () => {
    const chat = await createPage().enter();
    expect(await codeOf(chat.send("hi", { x: Infinity, y: 0 }))).toBe("invalid-position");
    expect(await codeOf(createPage({ position: { x: "1", y: 0 } as never }).start())).toBe("invalid-position");
  });

  it("stops calling a handler that unsubscribed, and survives one that throws", async () => {
    const page = createPage();
    const chat = await page.enter();
    const thrown: unknown[] = [];
    vi.stubGlobal("queueMicrotask", (run: () => void) => {
      try {
        run();
      } catch (error) {
        thrown.push(error);
      }
    });
    chat.on("people", () => {
      throw new Error("app fault");
    });
    const seen: unknown[] = [];
    const stop = chat.on("people", (people) => seen.push(people));
    page.socket.serve({ type: "joined", person: person("b", 1) });
    stop();
    page.socket.serve({ type: "left", peerId: "b" });
    expect(seen).toHaveLength(1);
    expect(thrown).toHaveLength(2);
  });
});

describe("req-006-proximity-sdk: messages", () => {
  it("resolves a send with the echo of its own ref", async () => {
    const page = createPage();
    const chat = await page.enter();
    const seen = collect<SpaceMessage>((handler) => chat.on("message", handler));
    chat.move({ x: 1, y: 1 });
    const first = chat.send("one");
    const second = chat.send("two", { x: 7, y: 7 });
    expect(page.socket.frames("say")).toEqual([
      { type: "say", text: "one", ref: "1", position: { x: 1, y: 1 } },
      { type: "say", text: "two", ref: "2", position: { x: 7, y: 7 } },
    ]);
    page.socket.serve({ type: "message", message: message("m2"), ref: "2" });
    page.socket.serve({ type: "message", message: message("m1"), ref: "1" });
    page.socket.serve({ type: "message", message: message("m3"), ref: "99" });
    page.socket.serve({ type: "message", message: message("m3") });
    expect((await first).id).toBe("m1");
    expect((await second).id).toBe("m2");
    expect(chat.messages.map(({ id }) => id)).toEqual(["m2", "m1", "m3"]);
    expect(seen.map(({ id }) => id)).toEqual(["m2", "m1", "m3"]);
  });

  it("leaves the position out while the person has none", async () => {
    const page = createPage();
    const chat = await page.enter();
    const sent = codeOf(chat.send("hi"));
    expect(page.socket.frames("say")).toEqual([{ type: "say", text: "hi", ref: "1" }]);
    page.socket.serve({ type: "refused", code: "no-position", ref: "1" });
    expect(await sent).toBe("no-position");
  });

  it("reports a refusal with no ref as an error", async () => {
    const page = createPage();
    const chat = await page.enter();
    const errors = collect((handler) => chat.on("error", handler));
    page.socket.serve({ type: "refused", code: "rate-limited" });
    expect(errors).toMatchObject([{ code: "rate-limited" }]);
  });

  it("stops a text that the service would refuse", async () => {
    const page = createPage();
    const chat = await page.enter();
    for (const text of ["", "  \n", "x".repeat(11)]) expect(await codeOf(chat.send(text))).toBe("invalid-text");
    // An emoji counts as one character, and the service trims the ends.
    void chat.send(`  ${"😀".repeat(10)}  `).catch(() => undefined);
    expect(page.socket.frames("say")).toHaveLength(1);
  });

  it("rejects a send that gets no answer", async () => {
    const page = createPage();
    const chat = await page.enter();
    const sent = codeOf(chat.send("hi"));
    await vi.advanceTimersByTimeAsync(9999);
    const other = codeOf(chat.send("yo"));
    await vi.advanceTimersByTimeAsync(1);
    expect(await sent).toBe("no-reply");
    page.socket.serve({ type: "message", message: message("m2"), ref: "2" });
    expect(await other).toBe("no error");
  });

  it("rejects the sends in flight when the socket drops, and brings what the page missed", async () => {
    const page = createPage();
    const chat = await page.enter(welcome({ messages: [message("m1")] }));
    const seen = collect<SpaceMessage>((handler) => chat.on("message", handler));
    const sent = codeOf(chat.send("hi"));
    page.socket.drop(1006);
    expect(await sent).toBe("connection-lost");
    expect(await codeOf(chat.send("hi"))).toBe("not-connected");
    await vi.advanceTimersByTimeAsync(500);
    await page.reenter(welcome({ messages: [message("m1"), message("m2")] }));
    expect(seen.map(({ id }) => id)).toEqual(["m2"]);
    expect(chat.messages.map(({ id }) => id)).toEqual(["m1", "m2"]);
  });

  it("keeps the newest messages up to its limit", async () => {
    const page = createPage();
    const chat = await page.enter(welcome({ messages: Array.from({ length: MESSAGE_LIMIT }, (_, i) => message(`old-${i}`)) }));
    page.socket.serve({ type: "message", message: message("new") });
    expect(chat.messages).toHaveLength(MESSAGE_LIMIT);
    expect(chat.messages.at(-1)?.id).toBe("new");
    expect(chat.messages[0]?.id).toBe("old-1");
    await settle();
  });
});
