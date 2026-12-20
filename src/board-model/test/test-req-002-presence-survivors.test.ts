import { describe, expect, it } from "vitest";
import { CURSOR_LIMIT, USER_COLOURS, colourForUser, parseCursor, parseVoice, readPresence } from "../src/index.ts";

const colour = USER_COLOURS[0] as string;
const user = { id: "u1", name: "Ann", colour };

describe("req-002-board-model-survivors: presence.ts", () => {
  it("rejects non-number, NaN and string coordinates", () => {
    expect(parseCursor({ x: Number.NaN, y: 0 })).toBeUndefined();
    expect(parseCursor({ x: "5", y: 0 })).toBeUndefined();
    expect(parseCursor({ x: 0, y: Number.POSITIVE_INFINITY })).toBeUndefined();
  });

  it("accepts a coordinate exactly at the limit", () => {
    expect(parseCursor({ x: CURSOR_LIMIT, y: -CURSOR_LIMIT })).toEqual({ x: CURSOR_LIMIT, y: -CURSOR_LIMIT });
    expect(parseCursor({ x: CURSOR_LIMIT * 2, y: 0 })).toBeUndefined();
  });

  it("rejects voice values that are arrays or functions carrying muted", () => {
    expect(parseVoice(Object.assign([], { muted: true }))).toBeUndefined();
    expect(parseVoice(Object.assign(() => 0, { muted: true }))).toBeUndefined();
    expect(parseVoice("muted")).toBeUndefined();
  });

  it("hashes user ids to fixed colours", () => {
    const ids = ["", "a", "u1", "alice", "bob-42"];
    const got = ids.map((id) => colourForUser(id));
    for (const c of got) expect(USER_COLOURS).toContain(c);
    expect(got).toEqual(["#a05a00", "#1d7a3a", "#1f7a70", "#007c8a", "#6d4c41"]);
  });

  it("rejects null state and null user", () => {
    expect(readPresence(null)).toBeUndefined();
    expect(readPresence({ user: null, cursor: null })).toBeUndefined();
    expect(readPresence([])).toBeUndefined();
    expect(readPresence(Object.assign(() => 0, { user, cursor: null }))).toBeUndefined();
  });

  it("rejects each non-string user field", () => {
    expect(readPresence({ user: { ...user, id: 1 }, cursor: null })).toBeUndefined();
    expect(readPresence({ user: { ...user, name: 1 }, cursor: null })).toBeUndefined();
    expect(readPresence({ user: { ...user, colour: 1 }, cursor: null })).toBeUndefined();
    expect(readPresence({ user, cursor: null })).toEqual({ user, cursor: null, voice: null });
  });

  it("rejects a malformed cursor or voice", () => {
    expect(readPresence({ user, cursor: { x: "a", y: 0 } })).toBeUndefined();
    expect(readPresence({ user, cursor: null, voice: { muted: "yes" } })).toBeUndefined();
  });
});
