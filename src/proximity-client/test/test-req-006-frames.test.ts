import { describe, expect, it, vi } from "vitest";
import { parseServerFrame } from "../src/frames.ts";
import { lifeLeft } from "../src/token.ts";
import { person, welcome } from "./fake-socket.ts";

const parse = (value: unknown) => parseServerFrame(JSON.stringify(value));
const message = { id: "m1", at: "2026-12-28T10:00:00Z", from: { kind: "agent", id: "a", name: "Agent" }, text: "hi", position: { x: 1, y: 2 } };

describe("req-006-proximity-sdk: frames from the service", () => {
  it.each([
    welcome({ people: [person("a", 1), person("b", null)], messages: [message as never] }),
    { type: "joined", person: person("a", 1) },
    { type: "changed", person: person("a", null, { voice: "muted" }) },
    { type: "left", peerId: "a" },
    { type: "moved", moves: [{ peerId: "a", position: { x: 1, y: 2 } }] },
    { type: "moved", moves: [{ peerId: "a", position: { x: 1, y: 2 }, facing: 90 }] },
    { type: "joined", person: person("a", 1, { facing: 0 }) },
    { type: "message", message, ref: "1" },
    { type: "message", message: { ...message, from: { kind: "person", id: "p", name: "P" } } },
    { type: "audio", url: "wss://media", token: "t" },
    { type: "pong" },
    { type: "refused", code: "rate-limited" },
    { type: "refused", code: "invalid-text", ref: "4" },
    { type: "refused", code: "no-position" },
    { type: "refused", code: "voice-full" },
    { type: "refused", code: "no-voice" },
    { type: "refused", code: "audio-unavailable" },
  ])("reads a good frame of type $type", (frame) => {
    expect(parse(frame)).toEqual(frame);
  });

  it.each([
    [null],
    [7],
    ["text"],
    [[]],
    [{}],
    [{ type: "news" }],
    [{ type: "joined" }],
    [{ type: "joined", person: { ...person("a", 1), voice: "loud" } }],
    [{ type: "joined", person: { ...person("a", 1), name: 7 } }],
    [{ type: "joined", person: { ...person("a", 1), userId: 7 } }],
    [{ type: "joined", person: { ...person("a", 1), peerId: 7 } }],
    [{ type: "joined", person: { ...person("a", 1), position: "here" } }],
    [{ type: "changed", person: { ...person("a", 1), position: undefined } }],
    [{ type: "left" }],
    [{ type: "moved", moves: "all" }],
    [{ type: "message" }],
    [{ type: "message", message: { ...message, id: 1 } }],
    [{ type: "message", message: { ...message, at: 1 } }],
    [{ type: "message", message: { ...message, text: 1 } }],
    [{ type: "message", message: { ...message, position: null } }],
    [{ type: "message", message: { ...message, from: { kind: "robot", id: "a", name: "A" } } }],
    [{ type: "message", message: { ...message, from: { kind: "agent", id: 1, name: "A" } } }],
    [{ type: "message", message: { ...message, from: { kind: "agent", id: "a" } } }],
    [{ type: "audio", url: "wss://media" }],
    [{ type: "audio", token: "t" }],
    [{ type: "refused", code: "unheard-of" }],
    [{ ...welcome(), peerId: 1 }],
    [{ ...welcome(), userId: 1 }],
    [{ ...welcome(), name: 1 }],
    [{ ...welcome(), app: 1 }],
    [{ ...welcome(), space: 1 }],
    [{ ...welcome(), distances: {} }],
    [{ ...welcome(), nearest: 1.5 }],
    [{ ...welcome(), maxLength: -1 }],
    [{ ...welcome(), voice: "yes" }],
    [{ ...welcome(), people: null }],
    [{ ...welcome(), messages: null }],
  ])("drops %j", (frame) => {
    expect(parse(frame)).toBeUndefined();
  });

  it("drops text that is not JSON, and data that is not text", () => {
    expect(parseServerFrame("{")).toBeUndefined();
    expect(parseServerFrame(new ArrayBuffer(4))).toBeUndefined();
  });

  it("keeps the good entries of a list with a bad one", () => {
    expect(parse({ type: "moved", moves: [{ peerId: "a", position: {} }, { peerId: 1, position: { x: 1, y: 1 } }, null, { peerId: "b", position: { x: 1, y: 1 } }] })).toEqual({
      type: "moved",
      moves: [{ peerId: "b", position: { x: 1, y: 1 } }],
    });
  });

  it("0000129: keeps a person whose facing makes no sense, without the facing", () => {
    expect(parse({ type: "joined", person: { ...person("a", 1), facing: "left" } })).toEqual({ type: "joined", person: person("a", 1) });
  });

  it("leaves out a ref that is not text", () => {
    expect(parse({ type: "refused", code: "rate-limited", ref: 3 })).toEqual({ type: "refused", code: "rate-limited" });
  });
});

describe("req-006-proximity-sdk: the end of a token", () => {
  const jwt = (claims: unknown) => `head.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.sign`;

  it("counts the milliseconds to exp, also with characters that base64url changes", () => {
    vi.useFakeTimers({ now: 1_600_000 });
    expect(lifeLeft(jwt({ exp: 1700, name: "ÿÿÿ>>>???" }))).toBe(100_000);
    expect(lifeLeft(jwt({ exp: 1700, iat: 1500 }))).toBe(100_000);
    expect(lifeLeft(jwt({ exp: 1700, iat: 1640 }))).toBe(60_000);
    expect(lifeLeft(jwt({ exp: 1500, iat: 1400 }))).toBe(-100_000);
    vi.useRealTimers();
  });

  it.each(["opaque", "a.b.c", jwt({}), jwt({ exp: "soon" })])("gives null for %s", (token) => {
    expect(lifeLeft(token)).toBeNull();
  });
});
