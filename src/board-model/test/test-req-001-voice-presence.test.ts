import { describe, expect, it } from "vitest";
import { SIGNAL_MAX_BYTES, colourForUser, parseSignal, readPresence, stampPresence } from "../src/index.ts";

const user = { id: "u-a", name: "Ada" };
const stampedUser = { id: "u-a", name: "Ada", colour: colourForUser("u-a") };

describe("REQ-001 voice presence and signals", () => {
  it("AC-1: stampPresence keeps a valid voice, nulls a missing one, and refuses a malformed one", () => {
    expect(stampPresence({ cursor: null, voice: { muted: true } }, user)).toEqual({ user: stampedUser, cursor: null, voice: { muted: true } });
    expect(stampPresence({ cursor: null }, user)).toEqual({ user: stampedUser, cursor: null, voice: null });
    expect(stampPresence({ cursor: null, voice: "on" }, user)).toBeUndefined();
    expect(stampPresence({ cursor: null, voice: { muted: "no" } }, user)).toBeUndefined();
    expect(stampPresence({ cursor: null, voice: { muted: false, extra: 1 } }, user)).toEqual({ user: stampedUser, cursor: null, voice: { muted: false } });
  });

  it("readPresence returns voice, with null for a missing one", () => {
    expect(readPresence({ user: stampedUser, cursor: null, voice: { muted: false } })?.voice).toEqual({ muted: false });
    expect(readPresence({ user: stampedUser, cursor: null })?.voice).toBeNull();
  });

  it("AC-2: parseSignal accepts offers, answers, and candidates only", () => {
    const signal = (to: unknown, data: unknown) => JSON.stringify({ t: "signal", to, data });
    expect(parseSignal(signal(3, { description: { type: "offer", sdp: "v=0" } }))).toEqual({ t: "signal", to: 3, data: { description: { type: "offer", sdp: "v=0" } } });
    expect(parseSignal(signal(0, { description: { type: "answer", sdp: "v=0" } }))?.to).toBe(0);
    const candidate = { candidate: "candidate:1 1 udp 1 127.0.0.1 5000 typ host", sdpMid: "0", sdpMLineIndex: 0 };
    expect(parseSignal(signal(3, { candidate }))).toEqual({ t: "signal", to: 3, data: { candidate } });
    expect(parseSignal(signal(3, { candidate: null }))).toEqual({ t: "signal", to: 3, data: { candidate: null } });
    expect(parseSignal(signal(3, { description: { type: "pranswer", sdp: "v=0" } }))).toBeUndefined();
    expect(parseSignal(signal(-1, { candidate: null }))).toBeUndefined();
    expect(parseSignal(signal(1.5, { candidate: null }))).toBeUndefined();
    expect(parseSignal(JSON.stringify({ t: "other", to: 3, data: { candidate: null } }))).toBeUndefined();
    expect(parseSignal("{not json")).toBeUndefined();
    expect(parseSignal(signal(3, { candidate: { candidate: 5 } }))).toBeUndefined();
  });

  it("AC-3: parseSignal refuses text above 16384 bytes in UTF-8", () => {
    expect(SIGNAL_MAX_BYTES).toBe(16384);
    const base = JSON.stringify({ t: "signal", to: 1, data: { description: { type: "offer", sdp: "" } } });
    const fits = JSON.stringify({ t: "signal", to: 1, data: { description: { type: "offer", sdp: "x".repeat(16384 - base.length) } } });
    expect(new TextEncoder().encode(fits).length).toBe(16384);
    expect(parseSignal(fits)).toBeDefined();
    const over = JSON.stringify({ t: "signal", to: 1, data: { description: { type: "offer", sdp: "x".repeat(16385 - base.length) } } });
    expect(parseSignal(over)).toBeUndefined();
    const multiByte = JSON.stringify({ t: "signal", to: 1, data: { description: { type: "offer", sdp: "é".repeat(9000) } } });
    expect(parseSignal(multiByte)).toBeUndefined();
  });
});
