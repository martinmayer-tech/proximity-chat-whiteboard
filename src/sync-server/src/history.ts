import { historyRatio, META_ROOT, rebuildBoard, RETIRED_KEY, retiredClocks } from "board-model";
import type { Logger } from "pino";
import * as Y from "yjs";

/** When a board history is rebuilt (ADR-0078). */
export interface HistorySettings {
  /** Stored size over rebuilt size that starts a reset once the board is quiet. */
  ratio: number;
  /** Ratio that starts a reset at once, without waiting for a quiet pause. */
  forceRatio: number;
  /** Stored size below which a board is never reset. */
  minBytes: number;
  /** Quiet time after the last change before a reset runs. */
  quietMs: number;
  /** Shortest gap between two rebuild measures of one board (ADR-0088). Defaults to MEASURE_MS. */
  measureMs?: number;
}

export const DEFAULT_HISTORY: HistorySettings = { ratio: 4, forceRatio: 8, minBytes: 65536, quietMs: 2000 };

// A rebuild takes tens of milliseconds on a large board, so each board gets one per gap (ADR-0088).
const MEASURE_MS = 30_000;

export interface HistoryResetOptions {
  settings: HistorySettings;
  boards: { reset?: (name: string, oldState: Uint8Array, newState: Uint8Array) => Promise<void> };
  logger: Logger;
  /** Closes the board's connections and event streams, and unloads it. */
  closeBoard(name: string): void;
  /** Measures a board by a full rebuild. Tests count its calls. */
  measure?: typeof historyRatio;
  /** Runs after a failed reset. Stores skipped during the reset must run again (ADR-0088). */
  onFailed?(name: string): void;
}

export interface HistoryReset {
  /** Boards whose reset has begun and that have not unloaded yet. */
  readonly resetting: Set<string>;
  /** True while a reset awaits the store, so the board must stay loaded. */
  isStoring(name: string): boolean;
  /** Starts no more resets, and resolves once each running reset ends. */
  close(): Promise<void>;
  /** Resets run since start. */
  count(): number;
  noteChange(name: string): void;
  /** Boards with per-board state held. */
  tracked(): number;
  /** Drops a board's per-board state. The server calls it when the board unloads (ADR-0083). */
  forget(name: string): void;
  /** Checks a board after a store. `stored` is the encoded size, when the caller knows it. */
  afterStore(name: string, document: Y.Doc, stored?: number): Promise<void>;
  /** Clocks that earlier resets retired. The first call, at load, also guards the record against clients. */
  retiredOf(document: Y.Doc): Map<number, number>;
}

function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  return a.length === b.length && a.every((byte, index) => byte === b[index]);
}

/** Rebuilds a board's history once it grows past the ratio (ADR-0078). */
export function createHistoryReset(options: HistoryResetOptions): HistoryReset {
  const { settings, boards, logger } = options;
  const closeBoard = (name: string): void => options.closeBoard(name);
  const resetting = new Set<string>();
  const lastChange = new Map<string, number>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  // Boards whose reset still awaits the store. An unload then keeps the flag until the store answers.
  const storing = new Set<string>();
  const unloadedWhileStoring = new Set<string>();
  const retired = new WeakMap<Y.Doc, Map<number, number>>();
  // The last measure of each board. A failed reset clears the ratio, so the next try waits for the next measure.
  const measured = new Map<string, { at: number; ratio: number }>();
  const measure = options.measure ?? historyRatio;
  const measureMs = settings.measureMs ?? MEASURE_MS;
  const running = new Set<Promise<void>>();
  let closed = false;
  let resets = 0;

  function stopTimer(name: string): void {
    clearTimeout(timers.get(name));
    timers.delete(name);
  }

  /** Checks the board again after `ms`. Each board holds at most one timer. */
  function checkLater(name: string, document: Y.Doc, ms: number): void {
    stopTimer(name);
    const timer = setTimeout(() => {
      timers.delete(name);
      afterStore(name, document).catch((err: unknown) => {
        logger.error({ documentName: name, reason: err instanceof Error ? err.message : "unknown" }, "history check failed");
      });
    }, ms);
    timer.unref();
    timers.set(name, timer);
  }

  async function reset(name: string, document: Y.Doc): Promise<void> {
    resetting.add(name);
    let old: Uint8Array;
    let next: Uint8Array;
    try {
      old = Y.encodeStateAsUpdate(document);
      const rebuilt = rebuildBoard(document);
      next = Y.encodeStateAsUpdate(rebuilt);
      rebuilt.destroy();
      if (!boards.reset) throw new Error("store has no reset");
      storing.add(name);
      await boards.reset(name, old, next);
    } catch (err) {
      logger.warn({ documentName: name, reason: err instanceof Error ? err.message : "unknown" }, "history reset failed");
      resetting.delete(name);
      unloadedWhileStoring.delete(name);
      storing.delete(name);
      measured.set(name, { at: Date.now(), ratio: -Infinity });
      options.onFailed?.(name);
      return;
    }
    storing.delete(name);
    if (unloadedWhileStoring.delete(name)) resetting.delete(name);
    resets++;
    logger.info({ documentName: name, before: old.length, after: next.length }, "history reset");
    closeBoard(name);
  }

  async function afterStore(name: string, document: Y.Doc, stored = Y.encodeStateAsUpdate(document).length): Promise<void> {
    if (closed || resetting.has(name) || stored < settings.minBytes) return;
    const now = Date.now();
    let last = measured.get(name);
    if (!last || now - last.at >= measureMs) {
      last = { at: now, ratio: measure(document).ratio };
      measured.set(name, last);
    } else if (last.ratio < settings.ratio) {
      // Too soon to measure again. The timer keeps the check from being lost.
      checkLater(name, document, last.at + measureMs - now);
      return;
    }
    if (last.ratio < settings.ratio) return;
    stopTimer(name);
    const quiet = now - (lastChange.get(name) ?? 0) >= settings.quietMs;
    if (last.ratio >= settings.forceRatio || quiet) {
      const run = reset(name, document);
      running.add(run);
      await run.finally(() => running.delete(run));
      return;
    }
    // Not quiet yet: check again once the pause has had time to pass.
    checkLater(name, document, settings.quietMs);
  }

  /** Puts the stored record back when a client changes it (ADR-0088). */
  function guardRecord(document: Y.Doc): void {
    const meta = document.getMap(META_ROOT);
    const first = meta.get(RETIRED_KEY);
    const original = first instanceof Uint8Array ? first : undefined;
    const heal = (): void => {
      const current = meta.get(RETIRED_KEY);
      if (original === undefined ? !meta.has(RETIRED_KEY) : current instanceof Uint8Array && sameBytes(current, original)) return;
      // The write calls this observer again, which then finds the original and stops.
      document.transact(() => {
        if (original === undefined) meta.delete(RETIRED_KEY);
        else meta.set(RETIRED_KEY, original);
      });
    };
    meta.observe(heal);
    document.once("destroy", () => meta.unobserve(heal));
  }

  return {
    resetting,
    isStoring: (name) => storing.has(name),
    async close() {
      closed = true;
      for (const name of [...timers.keys()]) stopTimer(name);
      await Promise.allSettled([...running]);
    },
    count: () => resets,
    tracked: () => lastChange.size,
    forget(name) {
      if (storing.has(name)) unloadedWhileStoring.add(name);
      else resetting.delete(name);
      lastChange.delete(name);
      measured.delete(name);
      stopTimer(name);
    },
    noteChange(name) {
      lastChange.set(name, Date.now());
    },
    afterStore,
    retiredOf(document) {
      let clocks = retired.get(document);
      if (!clocks) {
        clocks = retiredClocks(document);
        retired.set(document, clocks);
        guardRecord(document);
      }
      return clocks;
    },
  };
}
