import { historyRatio, rebuildBoard, retiredClocks } from "board-model";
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
}

export const DEFAULT_HISTORY: HistorySettings = { ratio: 4, forceRatio: 8, minBytes: 65536, quietMs: 2000 };

export interface HistoryResetOptions {
  settings: HistorySettings;
  boards: { reset?: (name: string, oldState: Uint8Array, newState: Uint8Array) => Promise<void> };
  logger: Logger;
  /** Closes the board's connections and event streams, and unloads it. */
  closeBoard(name: string): void;
}

export interface HistoryReset {
  /** Boards whose reset has begun and that have not unloaded yet. */
  readonly resetting: Set<string>;
  /** Resets run since start. */
  count(): number;
  noteChange(name: string): void;
  /** Boards with per-board state held. */
  tracked(): number;
  /** Drops a board's per-board state. The server calls it when the board unloads (ADR-0083). */
  forget(name: string): void;
  afterStore(name: string, document: Y.Doc): Promise<void>;
  retiredOf(document: Y.Doc): Map<number, number>;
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
  let resets = 0;

  async function reset(name: string, document: Y.Doc): Promise<void> {
    resetting.add(name);
    const old = Y.encodeStateAsUpdate(document);
    const rebuilt = rebuildBoard(document);
    const next = Y.encodeStateAsUpdate(rebuilt);
    rebuilt.destroy();
    try {
      if (!boards.reset) throw new Error("store has no reset");
      storing.add(name);
      await boards.reset(name, old, next);
    } catch (err) {
      logger.warn({ documentName: name, reason: err instanceof Error ? err.message : "unknown" }, "history reset failed");
      resetting.delete(name);
      unloadedWhileStoring.delete(name);
      return;
    } finally {
      storing.delete(name);
    }
    if (unloadedWhileStoring.delete(name)) resetting.delete(name);
    resets++;
    logger.info({ documentName: name, before: old.length, after: next.length }, "history reset");
    closeBoard(name);
  }

  async function afterStore(name: string, document: Y.Doc): Promise<void> {
    if (resetting.has(name)) return;
    const { stored, ratio } = historyRatio(document);
    if (stored < settings.minBytes || ratio < settings.ratio) return;
    clearTimeout(timers.get(name));
    timers.delete(name);
    const quiet = Date.now() - (lastChange.get(name) ?? 0) >= settings.quietMs;
    if (ratio >= settings.forceRatio || quiet) {
      await reset(name, document);
      return;
    }
    // Not quiet yet: check again once the pause has had time to pass.
    const timer = setTimeout(() => {
      timers.delete(name);
      afterStore(name, document).catch((err: unknown) => {
        logger.error({ documentName: name, reason: err instanceof Error ? err.message : "unknown" }, "history check failed");
      });
    }, settings.quietMs);
    timer.unref();
    timers.set(name, timer);
  }

  return {
    resetting,
    count: () => resets,
    tracked: () => lastChange.size,
    forget(name) {
      if (storing.has(name)) unloadedWhileStoring.add(name);
      else resetting.delete(name);
      lastChange.delete(name);
      clearTimeout(timers.get(name));
      timers.delete(name);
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
      }
      return clocks;
    },
  };
}
