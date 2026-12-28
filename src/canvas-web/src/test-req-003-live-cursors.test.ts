import { colourForUser } from "board-model";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCursorThrottle, remoteCursors, SEND_INTERVAL_MS } from "./cursors.ts";

describe("REQ-003 live cursors", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("AC-3: sends at most 20 updates per second and always sends the last position", () => {
    const sent: Array<{ x: number; y: number } | null> = [];
    const throttle = createCursorThrottle((cursor) => sent.push(cursor));
    for (let i = 0; i < 100; i++) {
      throttle.push({ x: i, y: i });
      vi.advanceTimersByTime(10);
    }
    vi.advanceTimersByTime(SEND_INTERVAL_MS);
    expect(SEND_INTERVAL_MS).toBe(50);
    expect(sent.length).toBeLessThanOrEqual(21);
    expect(sent.at(-1)).toEqual({ x: 99, y: 99 });
  });

  it("sends a null cursor at once and drops a pending move", () => {
    const sent: Array<{ x: number; y: number } | null> = [];
    const throttle = createCursorThrottle((cursor) => sent.push(cursor));
    throttle.push({ x: 1, y: 1 });
    throttle.push({ x: 2, y: 2 });
    throttle.push(null);
    vi.advanceTimersByTime(200);
    expect(sent).toEqual([{ x: 1, y: 1 }, null]);
  });

  it("lists remote cursors in screen space and skips its own state and bad states", () => {
    const ada = { user: { id: "u-a", name: "Ada", colour: colourForUser("u-a") }, cursor: { x: 100, y: 50 } };
    const states = new Map<number, unknown>([
      [1, { user: { id: "me", name: "Me", colour: "#000000" }, cursor: { x: 0, y: 0 } }],
      [2, ada],
      [3, { user: { id: "u-b", name: "Bob", colour: "#111111" }, cursor: null }],
      [4, { cursor: { x: 1, y: 1 } }],
    ]);
    const list = remoteCursors(states, 1, { x: 50, y: 0, zoom: 2 });
    expect(list).toEqual([{ clientId: 2, name: "Ada", colour: ada.user.colour, x: 100, y: 50, screen: { x: 100, y: 100 }, voice: "off" }]);
  });

  it("marks the voice of each cursor by the person's id", () => {
    const state = (id: string) => ({ user: { id, name: id, colour: colourForUser(id) }, cursor: { x: 0, y: 0 } });
    const states = new Map<number, unknown>([[2, state("u-a")], [3, state("u-b")], [4, state("u-c")]]);
    const voices: Record<string, "on" | "muted"> = { "u-a": "on", "u-b": "muted" };
    const list = remoteCursors(states, 1, { x: 0, y: 0, zoom: 1 }, (userId) => voices[userId] ?? "off");
    expect(list.map(({ name, voice }) => [name, voice])).toEqual([["u-a", "on"], ["u-b", "muted"], ["u-c", "off"]]);
  });
});
