import * as Y from "yjs";
import { RouteError } from "./http.ts";

/** What an agent edit needs from the server around one board (ADR-0083). */
export interface AgentEditGuards {
  /** True while a history reset replaces the board. */
  isResetting: () => boolean;
  /** Runs before the copy. Throws once the owner's byte budget is spent (ADR-0096). */
  beforeCopy?: () => void;
  /** Gets the size of the board state that the edit copies. */
  onCopy?: (bytes: number) => void;
  /** Checks the size cap and, on a yes, counts the update into the board's estimate. */
  allowsSize: (document: Y.Doc, update: Uint8Array) => boolean;
  /** Runs the callback inside one transaction on the live board. */
  transact: (apply: (document: Y.Doc) => void) => Promise<void>;
  /** Runs when the size cap refuses the edit. */
  onTooLarge?: () => void;
}

/**
 * Applies an agent change to the live board, or throws a RouteError.
 * The change runs on a copy first, so the size cap can refuse it before it lands (ADR-0016).
 * The reset check and the size cap run inside the synchronous transaction callback.
 * No reset can start between them and the write, so a 200 reply always means the edit stays.
 */
export async function applyAgentEdit<T>(document: Y.Doc, change: (copy: Y.Doc) => T, guards: AgentEditGuards): Promise<T> {
  // No await runs between the check and the charge, so parallel edits can't all pass on one budget.
  guards.beforeCopy?.();
  const state = Y.encodeStateAsUpdate(document);
  guards.onCopy?.(state.byteLength);
  const copy = new Y.Doc();
  try {
    Y.applyUpdate(copy, state);
    const before = Y.encodeStateVector(copy);
    const result = change(copy);
    const update = Y.encodeStateAsUpdate(copy, before);
    await guards.transact((live) => {
      if (guards.isResetting()) throw new RouteError(409, "board-reset");
      if (!guards.allowsSize(live, update)) {
        guards.onTooLarge?.();
        throw new RouteError(413, "board-too-large");
      }
      Y.applyUpdate(live, update);
    });
    return result;
  } finally {
    copy.destroy();
  }
}
