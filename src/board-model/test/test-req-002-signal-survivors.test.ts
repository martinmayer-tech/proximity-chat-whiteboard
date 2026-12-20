import { describe, expect, it } from "vitest";
import { SIGNAL_MAX_BYTES, parseInboundSignal, parseSignal, parseSignalData } from "../src/index.ts";

const offer = { description: { type: "offer", sdp: "v=0" } };
const cand = (c: Record<string, unknown>): string => JSON.stringify({ t: "signal", to: 1, data: { candidate: { candidate: "c", ...c } } });
const withProps = <T extends object>(base: T, props: Record<string, unknown>): T => Object.assign(base, props);

describe("req-002-board-model-survivors: signal.ts", () => {
  it("parseSignal refuses a target that is not a non-negative safe integer", () => {
    for (const to of [-1, 1.5, "1", null, 2 ** 53]) {
      expect(parseSignal(JSON.stringify({ t: "signal", to, data: offer }))).toBeUndefined();
    }
    expect(parseSignal(JSON.stringify({ t: "signal", to: 0, data: offer }))).toStrictEqual({ t: "signal", to: 0, data: offer });
  });

  it("candidate optional fields accept null and refuse wrong types", () => {
    expect(parseSignal(cand({ sdpMid: null, sdpMLineIndex: null, usernameFragment: null }))?.data).toStrictEqual({
      candidate: { candidate: "c", sdpMid: null, sdpMLineIndex: null, usernameFragment: null },
    });
    for (const bad of [
      { sdpMid: 5 },
      { sdpMLineIndex: -1 },
      { sdpMLineIndex: 1.5 },
      { sdpMLineIndex: "1" },
      { usernameFragment: 5 },
      { usernameFragment: [] },
    ]) {
      expect(parseSignal(cand(bad))).toBeUndefined();
    }
  });

  it("candidate omits absent optional fields and keeps present ones", () => {
    const bare = parseSignal(cand({}))?.data as unknown as { candidate: Record<string, unknown> };
    expect(Object.keys(bare.candidate)).toEqual(["candidate"]);
    expect(parseSignal(cand({ sdpMid: "0", sdpMLineIndex: 0, usernameFragment: "u" }))?.data).toStrictEqual({
      candidate: { candidate: "c", sdpMid: "0", sdpMLineIndex: 0, usernameFragment: "u" },
    });
    expect(parseSignalData({ candidate: null })).toStrictEqual({ candidate: null });
  });

  it("parseSignalData refuses null, arrays, functions and primitives", () => {
    expect(parseSignalData(null)).toBeUndefined();
    expect(parseSignalData(undefined)).toBeUndefined();
    expect(parseSignalData("description")).toBeUndefined();
    expect(parseSignalData(withProps([], offer))).toBeUndefined();
    expect(parseSignalData(withProps(() => 0, offer))).toBeUndefined();
    expect(parseSignalData({})).toBeUndefined();
  });

  it("parseSignalData refuses a description that is null, a function or the wrong shape", () => {
    expect(parseSignalData({ description: null })).toBeUndefined();
    expect(parseSignalData({ description: "offer" })).toBeUndefined();
    expect(parseSignalData({ description: withProps(() => 0, { type: "offer", sdp: "v=0" }) })).toBeUndefined();
    expect(parseSignalData({ description: { type: "pranswer", sdp: "v=0" } })).toBeUndefined();
    expect(parseSignalData({ description: { type: "answer", sdp: 1 } })).toBeUndefined();
  });

  it("parseSignalData refuses a candidate that is an array, function or primitive", () => {
    expect(parseSignalData({ candidate: withProps([], { candidate: "c" }) })).toBeUndefined();
    expect(parseSignalData({ candidate: withProps(() => 0, { candidate: "c" }) })).toBeUndefined();
    expect(parseSignalData({ candidate: "c" })).toBeUndefined();
    expect(parseSignalData({ candidate: { candidate: 1 } })).toBeUndefined();
  });

  it("parseInboundSignal accepts a relayed signal and refuses hostile text", () => {
    const ok = JSON.stringify({ t: "signal", from: 3, data: offer });
    expect(parseInboundSignal(ok)).toStrictEqual({ t: "signal", from: 3, data: offer });
    expect(parseInboundSignal(JSON.stringify({ t: "signal", from: 0, data: { candidate: null } }))).toStrictEqual({
      t: "signal",
      from: 0,
      data: { candidate: null },
    });
    for (const text of [
      "null",
      "[]",
      "42",
      '"signal"',
      "{not json",
      "",
      JSON.stringify({ t: "other", from: 3, data: offer }),
      JSON.stringify({ t: "", from: 3, data: offer }),
      JSON.stringify({ from: 3, data: offer }),
      JSON.stringify({ t: "signal", from: -1, data: offer }),
      JSON.stringify({ t: "signal", from: "3", data: offer }),
      JSON.stringify({ t: "signal", to: 3, data: offer }),
      JSON.stringify({ t: "signal", from: 3, data: {} }),
      JSON.stringify({ t: "signal", from: 3, data: [offer] }),
      JSON.stringify({ t: "signal", from: 3, data: { ...offer, pad: "x".repeat(SIGNAL_MAX_BYTES) } }),
    ]) {
      expect(parseInboundSignal(text)).toBeUndefined();
    }
  });
});
