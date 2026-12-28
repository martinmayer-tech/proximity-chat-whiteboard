import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_TIMER_MS, closeAtExpiry } from "../src/expiry.ts";
import { createBucket, createWindowCap } from "../src/limits.ts";

afterEach(() => void vi.useRealTimers());

describe("req-003-limits", () => {
  it("lets a burst through, then the steady rate", () => {
    let time = 1000;
    const take = createBucket(10, 3, () => time);
    expect([take(), take(), take(), take()]).toEqual([true, true, true, false]);
    time += 99;
    expect(take()).toBe(false);
    time += 1;
    expect([take(), take()]).toEqual([true, false]);
    time += 60_000;
    expect([take(), take(), take(), take()]).toEqual([true, true, true, false]);
    time -= 5000;
    expect(take()).toBe(false);
    time += 100;
    expect(take()).toBe(true);
  });

  it("slides the window of each key, and counts no refused event", () => {
    let time = 0;
    const cap = createWindowCap(() => time);
    expect(cap.allow("a", 2, 100)).toBe(true);
    time = 60;
    expect(cap.allow("a", 2, 100)).toBe(true);
    expect(cap.allow("a", 2, 100)).toBe(false);
    expect(cap.allow("b", 2, 100)).toBe(true);
    time = 99;
    expect(cap.allow("a", 2, 100)).toBe(false);
    time = 100;
    expect(cap.allow("a", 2, 100)).toBe(true);
    expect(cap.allow("a", 2, 100)).toBe(false);
  });

  it("forgets keys whose window has passed", () => {
    let time = 0;
    const cap = createWindowCap(() => time);
    cap.allow("a", 1, 100);
    time = 50;
    cap.allow("b", 1, 100);
    time = 99;
    cap.prune();
    expect(cap.size()).toBe(2);
    time = 100;
    cap.prune();
    expect(cap.size()).toBe(1);
  });

  it("waits for an expiry past the longest timer", () => {
    vi.useFakeTimers();
    const onExpire = vi.fn();
    closeAtExpiry(Date.now() + MAX_TIMER_MS + 1000, onExpire);
    vi.advanceTimersByTime(MAX_TIMER_MS + 999);
    expect(onExpire).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("runs a past expiry soon, and none after a cancel", () => {
    vi.useFakeTimers();
    const past = vi.fn();
    const cancelled = vi.fn();
    closeAtExpiry(Date.now() - 1000, past);
    closeAtExpiry(Date.now() + 10, cancelled)();
    vi.advanceTimersByTime(20);
    expect(past).toHaveBeenCalledTimes(1);
    expect(cancelled).not.toHaveBeenCalled();
  });
});
