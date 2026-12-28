/** The rate limits of the live spaces (ADR-0102). */

/** The most spaces that one app holds at once. */
export const MAX_SPACES = 1000;

/** The most connections of one person in one app, over all its spaces. */
export const MAX_CONNECTIONS = 10;

/**
 * Lets `perSecond` events through on average, and up to `burst` at once.
 * A stalled network delivers a pile of frames together, and that must not close a healthy client.
 */
export function createBucket(perSecond: number, burst: number, now: () => number = Date.now): () => boolean {
  let left = burst;
  let last = now();
  return () => {
    const time = now();
    // A clock that steps back must not take anything away.
    left = Math.min(burst, left + (Math.max(0, time - last) * perSecond) / 1000);
    last = time;
    if (left < 1) return false;
    left -= 1;
    return true;
  };
}

export interface WindowCap {
  /** Counts one event of the key, or returns false when the last `windowMs` already hold `limit`. */
  allow(key: string, limit: number, windowMs: number): boolean;
  /** Drops the keys whose window has passed. */
  prune(): void;
  size(): number;
}

/** A sliding window for each key, so no burst fits around the edge of a fixed one. */
export function createWindowCap(now: () => number = Date.now): WindowCap {
  const keys = new Map<string, { times: number[]; until: number }>();
  return {
    allow(key, limit, windowMs) {
      const time = now();
      const times = (keys.get(key)?.times ?? []).filter((earlier) => time - earlier < windowMs);
      if (times.length >= limit) return false;
      times.push(time);
      keys.set(key, { times, until: time + windowMs });
      return true;
    },
    prune() {
      const time = now();
      for (const [key, { until }] of keys) if (until <= time) keys.delete(key);
    },
    size: () => keys.size,
  };
}

/** The most calls to the audio server that one task makes at once. */
const LANES = 8;
/** After this many failures the server counts as gone, so a long list doesn't wait for each timeout. */
const MAX_FAILURES = 3;

/** Runs the work for each item, a few at a time. Leaves out an item that fails, and stops after three failures. */
export async function forEachBounded<T>(items: readonly T[], work: (item: T) => Promise<void>): Promise<void> {
  const left = items.values();
  let failures = 0;
  const lane = async () => {
    // The lanes share one iterator, so each item goes to one lane.
    for (const item of left) {
      await work(item).catch(() => (failures += 1));
      if (failures >= MAX_FAILURES) return;
    }
  };
  await Promise.all(Array.from({ length: LANES }, lane));
}
