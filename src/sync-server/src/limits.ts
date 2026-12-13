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
