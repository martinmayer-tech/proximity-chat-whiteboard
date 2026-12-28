import { describe, expect, it } from "vitest";
import { PRESENCE_MAX_BYTES, USER_COLOURS, colourForUser, parseCursor, readPresence, stampPresence } from "../src/index.ts";

describe("REQ-001 presence schema", () => {
  it("AC-1: parseCursor accepts finite world points and null only", () => {
    expect(parseCursor({ x: 1, y: 2 })).toEqual({ x: 1, y: 2 });
    expect(parseCursor(null)).toBeNull();
    expect(parseCursor({ x: "1", y: 2 })).toBeUndefined();
    expect(parseCursor({ x: Number.NaN, y: 0 })).toBeUndefined();
    expect(parseCursor({ x: 2e9, y: 0 })).toBeUndefined();
    expect(parseCursor(undefined)).toBeUndefined();
    expect(parseCursor([1, 2])).toBeUndefined();
  });

  it("parseCursor drops extra cursor fields", () => {
    expect(parseCursor({ x: 3, y: -4, z: 9 })).toEqual({ x: 3, y: -4 });
  });

  it("AC-2: colourForUser is stable and spreads over the fixed set", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const id = `user-${i}`;
      const colour = colourForUser(id);
      expect(colourForUser(id)).toBe(colour);
      expect(USER_COLOURS).toContain(colour);
      seen.add(colour);
    }
    expect(USER_COLOURS).toHaveLength(12);
    expect(seen.size).toBeGreaterThanOrEqual(8);
  });

  it("AC-3: stampPresence keeps the connection user and the cursor only", () => {
    const user = { id: "u-a", name: "Ada" };
    const stamped = stampPresence({ user: { id: "u-b", name: "Bob", colour: "#000000" }, cursor: { x: 5, y: 6 }, x: 1 }, user);
    expect(stamped).toEqual({ user: { id: "u-a", name: "Ada", colour: colourForUser("u-a") }, cursor: { x: 5, y: 6 } });
  });

  it("stampPresence sets a missing cursor to null and refuses a malformed one", () => {
    const user = { id: "u-a", name: "Ada" };
    expect(stampPresence({}, user)).toEqual({ user: { id: "u-a", name: "Ada", colour: colourForUser("u-a") }, cursor: null });
    expect(stampPresence({ cursor: { x: "a", y: 1 } }, user)).toBeUndefined();
  });

  it("req-003: presence holds the user and the cursor alone, whatever voice an old page sends", () => {
    const user = { id: "u-a", name: "Ada" };
    const plain = { user: { ...user, colour: colourForUser("u-a") }, cursor: null };
    for (const voice of [null, { muted: false }, "on", { muted: "no" }]) {
      expect(stampPresence({ cursor: null, voice }, user)).toEqual(plain);
      expect(readPresence({ ...plain, voice })).toEqual(plain);
    }
  });

  it("PRESENCE_MAX_BYTES is 1024", () => {
    expect(PRESENCE_MAX_BYTES).toBe(1024);
  });

  it("readPresence accepts a stamped state and refuses one with no user", () => {
    const stamped = stampPresence({ cursor: { x: 1, y: 1 } }, { id: "u-a", name: "Ada" });
    expect(readPresence(stamped)).toEqual(stamped);
    expect(readPresence({ cursor: { x: 1, y: 1 } })).toBeUndefined();
    expect(readPresence({ user: { id: "u", name: "N", colour: "#000000" }, cursor: { x: "1", y: 1 } })).toBeUndefined();
    expect(readPresence(null)).toBeUndefined();
  });

  it("white label text on each user colour has a contrast ratio of at least 4.5", () => {
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => {
        const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      }) as [number, number, number];
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    for (const colour of USER_COLOURS) expect(1.05 / (luminance(colour) + 0.05)).toBeGreaterThanOrEqual(4.5);
  });
});
