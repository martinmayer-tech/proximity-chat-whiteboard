import type { Logger } from "pino";
import * as Y from "yjs";

/** Logs one warning per connection, message, and reason, so a noisy client can't flood the log. */
export function createWarnOnce(logger: Logger): (connection: object, msg: string, fields: { documentName: string } & Record<string, string>) => void {
  const seen = new WeakMap<object, Set<string>>();
  return (connection, msg, fields) => {
    const keys = seen.get(connection) ?? new Set<string>();
    seen.set(connection, keys);
    const key = `${msg}:${Object.values(fields).join(":")}`;
    if (keys.has(key)) return;
    keys.add(key);
    logger.warn(fields, msg);
  };
}

/** Allows at most `limit` events per connection in each fixed window of `windowMs` (ADR-0009). */
export function createRateCap(limit: number, windowMs = 1000, now: () => number = Date.now): (connection: object) => boolean {
  const windows = new WeakMap<object, { start: number; count: number }>();
  return (connection) => {
    const time = now();
    const window = windows.get(connection);
    if (!window || time - window.start >= windowMs) {
      windows.set(connection, { start: time, count: 1 });
      return true;
    }
    window.count++;
    return window.count <= limit;
  };
}

/** The id every client shares with auth off. It skips the person caps, so a local stack keeps working. */
const ANONYMOUS_ID = "anonymous";

/** Why a sync request gets no reply (ADR-0090). */
export type SyncRefusal = "sync-rate-limited" | "slow-reader";

/** Caps sync step 1 requests, which each make the server encode the whole board (ADR-0090). */
export function createSyncRequestCheck(options: {
  maxBufferedBytes: number;
  perSocket: number;
  perPerson: number;
  windowMs: number;
  now?: () => number;
}): (socket: { bufferedAmount?: number }, userId: string) => SyncRefusal | undefined {
  const now = options.now ?? Date.now;
  const allowSocket = createRateCap(options.perSocket, options.windowMs, now);
  const people = new Map<string, { start: number; count: number }>();
  const allowPerson = (userId: string): boolean => {
    const time = now();
    const window = people.get(userId);
    if (!window || time - window.start >= options.windowMs) {
      // Old windows go, so the map holds only people seen in the last window.
      for (const [other, entry] of people) if (time - entry.start >= options.windowMs) people.delete(other);
      people.set(userId, { start: time, count: 1 });
      return true;
    }
    window.count += 1;
    return window.count <= options.perPerson;
  };
  return (socket, userId) => {
    // A reader that leaves a whole board unread gets no more copies.
    if ((socket.bufferedAmount ?? 0) > options.maxBufferedBytes) return "slow-reader";
    if (!allowSocket(socket)) return "sync-rate-limited";
    if (userId !== ANONYMOUS_ID && !allowPerson(userId)) return "sync-rate-limited";
    return undefined;
  };
}

/** A budget of handled bytes per key in each fixed window (ADR-0096). */
export interface ByteBudget {
  /** True while the key has budget left. A call that starts may then pass the budget once. */
  open(key: string): boolean;
  charge(key: string, bytes: number): void;
  size(): number;
}

export function createByteBudget(bytesPerWindow: number, windowMs = 1000, now: () => number = Date.now): ByteBudget {
  const windows = new Map<string, { start: number; bytes: number }>();
  const spent = (key: string): number => {
    const window = windows.get(key);
    return window && now() - window.start < windowMs ? window.bytes : 0;
  };
  return {
    open: (key) => spent(key) < bytesPerWindow,
    charge(key, bytes) {
      const time = now();
      // Old windows go, so the map holds only keys charged in the last window.
      for (const [other, entry] of windows) if (time - entry.start >= windowMs) windows.delete(other);
      const window = windows.get(key);
      if (window) window.bytes += bytes;
      else windows.set(key, { start: time, bytes });
    },
    size: () => windows.size,
  };
}

/** Counts open connections per key. `open` returns false once the key holds more than `limit` (ADR-0090). */
export function createConnectionCount(limit: number): { open(key: string): boolean; close(key: string): void; size(): number } {
  const counts = new Map<string, number>();
  return {
    open(key) {
      const count = (counts.get(key) ?? 0) + 1;
      counts.set(key, count);
      return count <= limit;
    },
    close(key) {
      const count = (counts.get(key) ?? 1) - 1;
      if (count <= 0) counts.delete(key);
      else counts.set(key, count);
    },
    size: () => counts.size,
  };
}

/** The largest encoded state a board may reach (ADR-0016). 2000 notes of full text fit. */
export const MAX_BOARD_BYTES = 4 * 1024 * 1024;

/** State bytes one struct or one delete range may add past the update's own bytes. A probe measured 13 (ADR-0030). */
const SPLIT_WEIGHT_BYTES = 32;

/** An update's byte length plus a weight for each struct and delete range, since each can split stored items. */
function weightedSize(update: Uint8Array): number {
  const { structs, ds } = Y.decodeUpdate(update);
  let ranges = 0;
  for (const items of ds.clients.values()) ranges += items.length;
  return update.byteLength + SPLIT_WEIGHT_BYTES * (structs.length + ranges);
}

/** Encoded state size of a document, or of a copy with `update` applied. Throws on a malformed update. */
function stateSizes(document: Y.Doc, update: Uint8Array): { before: number; after: number } {
  const state = Y.encodeStateAsUpdate(document);
  const copy = new Y.Doc();
  try {
    Y.applyUpdate(copy, state);
    Y.applyUpdate(copy, update);
    return { before: state.byteLength, after: Y.encodeStateAsUpdate(copy).byteLength };
  } finally {
    copy.destroy();
  }
}

/**
 * Allows an update unless it grows a board past `maxBytes` (ADR-0016). A running estimate per
 * document keeps small boards cheap, and weighs each struct and delete range (ADR-0030). The
 * weighted estimate is an upper bound, so after a measure the check measures again only when the
 * estimate would pass the cap (ADR-0039). `onMeasure` lets tests count measures.
 */
export function createSizeCap(maxBytes: number, onMeasure?: () => void): (document: Y.Doc, update: Uint8Array) => boolean {
  const estimates = new WeakMap<Y.Doc, number>();
  // Boards that a measure has corrected. Their estimate rests on a real size, not on drift.
  const measured = new WeakSet<Y.Doc>();
  const threshold = Math.floor((maxBytes * 3) / 4);
  return (document, update) => {
    let estimate = estimates.get(document);
    if (estimate === undefined) {
      estimate = Y.encodeStateAsUpdate(document).byteLength;
      estimates.set(document, estimate);
    }
    let weighted: number;
    try {
      weighted = weightedSize(update);
    } catch {
      return false;
    }
    if (estimate + weighted <= (measured.has(document) ? maxBytes : threshold)) {
      estimates.set(document, estimate + weighted);
      return true;
    }
    let sizes: { before: number; after: number };
    try {
      onMeasure?.();
      sizes = stateSizes(document, update);
    } catch {
      return false;
    }
    const allowed = sizes.after <= maxBytes || sizes.after <= sizes.before;
    estimates.set(document, allowed ? sizes.after : sizes.before);
    measured.add(document);
    return allowed;
  };
}
