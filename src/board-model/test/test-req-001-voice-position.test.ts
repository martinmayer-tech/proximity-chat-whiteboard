import { describe, expect, it } from "vitest";
import { colourForUser, parseVoice, readPresence, stampPresence } from "../src/index.ts";

const user = { id: "u-a", name: "Ada" };
const stampedUser = { id: "u-a", name: "Ada", colour: colourForUser("u-a") };

describe("REQ-001 voice position", () => {
  it("AC-1: stampPresence keeps a valid voice position", () => {
    const stamped = stampPresence({ cursor: null, voice: { muted: false, position: { x: 10, y: -20 } } }, user);
    expect(stamped).toEqual({ user: stampedUser, cursor: null, voice: { muted: false, position: { x: 10, y: -20 } } });
  });

  it("AC-2: parseVoice refuses an unbounded, mistyped, or partial position", () => {
    expect(parseVoice({ muted: false, position: { x: 2e9, y: 0 } })).toBeUndefined();
    expect(parseVoice({ muted: false, position: { x: "1", y: 0 } })).toBeUndefined();
    expect(parseVoice({ muted: false, position: { x: 1 } })).toBeUndefined();
    expect(parseVoice({ muted: false, position: [1, 2] })).toBeUndefined();
    expect(parseVoice({ muted: false, position: { x: Number.NaN, y: 0 } })).toBeUndefined();
  });

  it("AC-3: a voice without a position has no position field", () => {
    const voice = readPresence({ user: stampedUser, cursor: null, voice: { muted: true } })?.voice;
    expect(voice).toEqual({ muted: true });
    expect(voice && "position" in voice).toBe(false);
  });
});
