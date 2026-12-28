import type { Author } from "proximity-model";
import { describe, expect, it } from "vitest";
import { cleanText, createMessageIds, createMessageRing } from "../src/messages.ts";
import { Refusal } from "../src/types.ts";
import { makeApp, startLive, until } from "./live-harness.ts";

const POINT = { x: 1, y: 2 };
const LIMITS = makeApp().messages;
const agent: Author = { kind: "agent", id: "helper", name: "Helper" };
const refused = (status: number, code: string) => expect.objectContaining({ status, code }) as Error;

describe("req-005-messages", () => {
  it("sends a message from a point to everyone, with the ref to the sender only", async () => {
    const { enter } = await startLive();
    const ann = await enter("ann", { position: POINT });
    const bob = await enter("bob");
    ann.send({ type: "say", text: "  hello\r\nthere ", ref: "r1" });
    const own = await ann.next("message");
    expect(own.ref).toBe("r1");
    expect(own.message).toEqual({
      id: expect.any(String) as string,
      at: expect.stringMatching(/^\d{4}-.*Z$/) as string,
      from: { kind: "person", id: "ann", name: "Name of ann" },
      text: "hello\nthere",
      position: POINT,
    });
    expect(await bob.next("message")).toEqual({ type: "message", message: own.message });
    ann.send({ type: "say", text: "there", ref: "r2", position: { x: 9, y: 9 } });
    expect((await bob.next("message")).message.position).toEqual({ x: 9, y: 9 });
    expect((await enter("cat")).all("welcome")[0]?.messages.map(({ text }) => text)).toEqual(["hello\nthere", "there"]);
  });

  it("refuses one frame and keeps the socket", async () => {
    const { enter } = await startLive({ app: makeApp({ messages: { ...LIMITS, maxLength: 3, perWindow: 2 } }) });
    const ann = await enter("ann");
    const second = await enter("ann");
    const say = (text: string, ref: string, position?: typeof POINT) => ann.send({ type: "say", text, ref, position });
    say("abcd", "long", POINT);
    expect(await ann.next("refused")).toEqual({ type: "refused", code: "invalid-text", ref: "long" });
    say("abc", "lost");
    expect(await ann.next("refused")).toEqual({ type: "refused", code: "no-position", ref: "lost" });
    say("a", "1", POINT);
    // The limit counts the person, so a second tab gives no more messages.
    second.send({ type: "say", text: "b", ref: "2", position: POINT });
    await second.next("message");
    await second.next("message");
    say("c", "3", POINT);
    expect(await ann.next("refused")).toEqual({ type: "refused", code: "rate-limited", ref: "3" });
    expect(ann.socket.readyState).toBe(ann.socket.OPEN);
  });

  it("closes for a say frame without a proper ref", async () => {
    const { enter } = await startLive();
    for (const ref of ["", "x".repeat(65)]) {
      const ann = await enter("ann");
      ann.send({ type: "say", text: "a", ref, position: POINT });
      expect((await ann.closed).code).toBe(4400);
    }
  });

  it("marks an agent's message, and limits each agent", async () => {
    const { enter, spaces, app } = await startLive({ app: makeApp({ messages: { ...LIMITS, perWindow: 1 } }) });
    const ann = await enter("ann");
    const sent = spaces.post(app, "hall", agent, " beep ", POINT);
    expect(sent).toMatchObject({ from: agent, text: "beep", position: POINT });
    expect(await ann.next("message")).toEqual({ type: "message", message: sent });
    expect(() => spaces.post(app, "hall", agent, "again", POINT)).toThrow(refused(429, "rate-limited"));
    expect(() => spaces.post(app, "hall", agent, " ", POINT)).toThrow(refused(400, "invalid-request"));
    expect(() => spaces.post(app, "hall", agent, " ", POINT)).toThrow(Refusal);
    // A person with the agent's id has a limit of their own.
    spaces.post(app, "hall", { ...agent, kind: "person" }, "mine", POINT);
    spaces.post(app, "hall", { ...agent, id: "second" }, "other", POINT);
    expect(spaces.messages(app, "hall", { limit: 200 }).map(({ text }) => text)).toEqual(["beep", "mine", "other"]);
  });

  it("opens the message window again after its seconds, and sends the sender one copy", async () => {
    let time = Date.now();
    const { enter } = await startLive({ now: () => time, app: makeApp({ messages: { ...LIMITS, perWindow: 1, windowSeconds: 10 } }) });
    const ann = await enter("ann", { position: POINT });
    const say = (ref: string) => ann.send({ type: "say", text: ref, ref });
    say("first");
    await ann.next("message");
    time += 9_999;
    say("early");
    expect((await ann.next("refused")).ref).toBe("early");
    time += 1;
    say("later");
    expect((await ann.next("message")).ref).toBe("later");
    expect(ann.all("message")).toHaveLength(2);
  });

  it("drops the space that stood empty longest when the app is full", async () => {
    const { enter, connect, spaces, app } = await startLive({ maxSpaces: 3 });
    const texts = (space: string) => spaces.messages(app, space, { limit: 10 }).map(({ text }) => text);
    const ann = await enter("ann", { space: "busy", position: POINT });
    spaces.post(app, "busy", agent, "kept", POINT);
    const bob = await enter("bob", { space: "second" });
    spaces.post(app, "second", agent, "newer", POINT);
    spaces.post(app, "third", agent, "older", POINT);
    bob.socket.close();
    await until(() => spaces.people(app, "second").length === 0);

    await enter("cat", { space: "fourth" });
    expect([texts("busy"), texts("second"), texts("third")]).toEqual([["kept"], ["newer"], []]);
    // A new message makes an empty space the newest again, but here it is the only empty one.
    spaces.post(app, "fifth", agent, "last", POINT);
    expect([texts("busy"), texts("second"), texts("fifth")]).toEqual([["kept"], [], ["last"]]);
    await enter("dan", { space: "fifth" });
    const late = await connect("sixth");
    late.send({ type: "join", accessToken: "eve" });
    expect(await late.closed).toEqual({ code: 1013, reason: "spaces" });
    expect(spaces.count(app.id)).toBe(3);
    expect(ann.socket.readyState).toBe(ann.socket.OPEN);
  });

  it("counts a new message as use of an empty space", async () => {
    const { spaces, app } = await startLive({ maxSpaces: 2 });
    for (const space of ["first", "second", "first", "third"]) spaces.post(app, space, agent, space, POINT);
    expect(spaces.messages(app, "first", { limit: 10 })).toHaveLength(2);
    expect(spaces.messages(app, "second", { limit: 10 })).toEqual([]);
  });

  it("drops no space for a join without a valid ticket", async () => {
    const { connect, spaces, app } = await startLive({ maxSpaces: 1, app: makeApp({ entry: "ticket" }) });
    spaces.post(app, "hall", agent, "one", POINT);
    const eve = await connect("yard");
    eve.send({ type: "join", accessToken: "eve", ticket: "made-up" });
    expect((await eve.closed).reason).toBe("ticket");
    expect(spaces.messages(app, "hall", { limit: 10 })).toHaveLength(1);
  });

  it("opens no space past the cap for an agent", async () => {
    const { enter, spaces, app } = await startLive({ maxSpaces: 1 });
    await enter("ann");
    spaces.post(app, "hall", agent, "one", POINT);
    expect(() => spaces.post(app, "yard", agent, "two", POINT)).toThrow(refused(429, "rate-limited"));
    spaces.post(app, "hall", agent, "three", POINT);
    expect(spaces.count(app.id)).toBe(1);
  });

  it("keeps messages of an empty space until they expire", async () => {
    let time = Date.now();
    const { enter, spaces, app } = await startLive({ now: () => time, app: makeApp({ messages: { ...LIMITS, hours: 1, perWindow: 1 } }) });
    const ann = await enter("ann", { position: POINT });
    ann.send({ type: "say", text: "a", ref: "1" });
    await ann.next("message");
    ann.socket.close();
    const bob = await enter("bob");
    expect(bob.all("welcome")[0]?.messages).toHaveLength(1);
    spaces.remove(app, "hall", "bob");
    spaces.remove(app, "hall", "ann");
    time += 3_599_000;
    spaces.sweep();
    expect(spaces.count(app.id)).toBe(1);
    time += 1000;
    spaces.sweep();
    expect(spaces.count(app.id)).toBe(0);
    expect(spaces.messages(app, "hall", { limit: 10 })).toEqual([]);
  });

  it("sweeps by itself", async () => {
    let time = 0;
    const { spaces, app } = await startLive({ now: () => time, sweepMs: 10 });
    spaces.post(app, "hall", agent, "one", POINT);
    time = 25 * 3_600_000;
    await expect.poll(() => spaces.count(app.id)).toBe(0);
  });

  it("keeps the newest messages, and reads on from an id", () => {
    let time = 0;
    const ring = createMessageRing({ ...LIMITS, keep: 3, hours: 1 }, createMessageIds(() => time), () => time);
    const ids = ["a", "b", "c", "d"].map((text) => {
      time += 1000;
      return ring.add(agent, text, POINT).id;
    });
    const read = (after?: string, limit = 200) => ring.read({ after, limit }).map(({ text }) => text);
    expect(read()).toEqual(["b", "c", "d"]);
    expect(read(undefined, 2)).toEqual(["b", "c"]);
    expect(read(ids[1])).toEqual(["c", "d"]);
    expect(read(ids[1], 1)).toEqual(["c"]);
    expect(read(ids[3])).toEqual([]);
    expect(read(ids[0])).toEqual(["b", "c", "d"]);
    expect(read("unknown")).toEqual(["b", "c", "d"]);
    time = 3_600_000 + 3000;
    expect(read()).toEqual(["d"]);
    time += 1000;
    expect(read()).toEqual([]);
  });

  it("makes ids that sort by time and differ after a restart", () => {
    let time = 1_800_000_000_000;
    const next = createMessageIds(() => time);
    const ids: string[] = [];
    for (let count = 0; count < 50; count++) ids.push(next());
    time -= 5000;
    ids.push(next());
    time += 5001;
    ids.push(next());
    expect([...ids].sort()).toEqual(ids);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(ids.map((id) => id.length))).toEqual(new Set([24]));
    time = 1_800_000_000_000;
    expect(ids).not.toContain(createMessageIds(() => time)());
    // An earlier time sorts first, even with fewer digits.
    expect(createMessageIds(() => 1)() < createMessageIds(() => 1_000_000)()).toBe(true);
  });

  it.each([
    ["blank", " \n\t "],
    ["zero-width only", "\u200B\u200D"],
    ["a control character", "a\u0007b"],
    ["a tab", "a\tb"],
    ["a delete character", "a\u007Fb"],
    ["an override", "a\u202Eb"],
    ["an isolate", "a\u2066b"],
    ["half a pair", "a\uD83Db"],
    ["too long", "abcdefghijk"],
  ])("refuses text with %s", (_, text) => {
    expect(cleanText(text, 10)).toBeUndefined();
  });

  it("counts code points, and keeps line breaks and joined emoji", () => {
    expect(cleanText("😀".repeat(10), 10)).toBe("😀".repeat(10));
    expect(cleanText("😀".repeat(11), 10)).toBeUndefined();
    expect(cleanText(" a\r\nb ", 3)).toBe("a\nb");
    expect(cleanText("👩‍💻 שלום", 10)).toBe("👩‍💻 שלום");
  });
});
