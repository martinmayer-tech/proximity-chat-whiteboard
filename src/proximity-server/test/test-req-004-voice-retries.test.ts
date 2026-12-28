import pino from "pino";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createVoice } from "../src/voice.ts";
import { fakeAudio, makeApp } from "./live-harness.ts";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("req-004-voice-retries", () => {
  const start = (remove: () => Promise<void>) => {
    const lines: string[] = [];
    const logger = pino({}, { write: (line: string) => void lines.push(line) });
    const audio = fakeAudio({ remove });
    const line = createVoice({ audio, logger }).line(makeApp(), "hall", "p1");
    const ask = () => new Promise<string | undefined>((resolve) => line.grant(resolve, () => resolve(undefined)));
    const removals = () => audio.calls.filter((call) => call === "remove p1").length;
    return { line, ask, removals, logs: () => lines.map((text) => JSON.parse(text) as Record<string, unknown>) };
  };

  it("doubles the wait between five tries, then gives up", async () => {
    const { line, ask, removals, logs } = start(() => Promise.reject(new Error("down")));
    await ask();
    line.leave();
    const counts: number[] = [];
    for (const wait of [0, 499, 1, 999, 1, 1999, 1, 3999, 1, 60_000]) {
      await vi.advanceTimersByTimeAsync(wait);
      counts.push(removals());
    }
    expect(counts).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
    expect(logs().at(-1)).toMatchObject({ msg: "audio-remove-gave-up", app: "game", space: "hall", peerId: "p1" });
  });

  it("gives the next token as soon as the last try has failed", async () => {
    const { line, ask } = start(() => Promise.reject(new Error("down")));
    await ask();
    line.leave();
    let token: string | undefined;
    void ask().then((given) => (token = given));
    await vi.advanceTimersByTimeAsync(7499);
    expect(token).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    expect(token).toBe("game/hall/p1/2");
  });

  it("removes a peer once, however often it leaves", async () => {
    const { line, ask, removals } = start(() => Promise.resolve());
    line.leave();
    expect(removals()).toBe(0);
    await ask();
    line.leave();
    await vi.advanceTimersByTimeAsync(0);
    line.leave();
    await vi.advanceTimersByTimeAsync(0);
    expect(removals()).toBe(1);
  });
});
