import { HocuspocusProvider, WebSocketStatus } from "@hocuspocus/provider";
import { useSyncExternalStore } from "react";
import { IndexeddbPersistence } from "y-indexeddb";
import { listNotes, reapplyNotes, type Note } from "board-model";
import { offlineCopyName } from "./offline-copy.ts";
import * as Y from "yjs";
import { BOARD_RESET, createRefusal, signsOut, TOKEN_EXPIRED, type Refusal } from "./notices.ts";
import { restorePresenceOnReturn } from "./presence-return.ts";
import { syncUrlFrom } from "./settings.ts";

export interface Sync {
  doc: Y.Doc;
  provider: HocuspocusProvider;
  /** The server's refusal of this board, if any (ADR-0020). */
  refusal: Refusal;
  /** Notes reapplied after a history reset, or null until they are applied (req-002 stale-client recovery). */
  reapplied: () => number | null;
  subscribeReapplied: (listener: () => void) => () => void;
  /** The signed-in subject, or `undefined` with sign-in off. Voice skips this user's other tabs (ADR-0056). */
  userId: string | undefined;
  /** Returns the current access token, or `undefined` with sign-in off. The TURN fetch sends it (ADR-0069). */
  token: (() => Promise<string>) | undefined;
  /** Runs `flush` before the document closes, so pending local edits land first (ADR-0055). Returns a remover. */
  beforeDestroy: (flush: () => void) => () => void;
  destroy: () => void;
}

function syncUrl(): string {
  return syncUrlFrom(import.meta.env.VITE_SYNC_URL, location.hostname);
}

/**
 * Creates the replica Y.Doc, keeps its offline copy in IndexedDB, and connects it
 * to the sync server under the Board name (ADR-0006).
 */
export interface SyncAuth {
  /** Returns the current access token. */
  token: () => Promise<string>;
  /** Runs when sync-server refuses the token. */
  onRefused: () => void;
  /** Runs `listener` after each token renewal, and returns a remover (ADR-0088). */
  onRenewed?: (listener: () => void) => () => void;
  /** The signed-in account's subject, which names its offline copy (ADR-0049). */
  subject: string;
}

/** The notes this browser still has to send: all of them when the copy is unsynced, none otherwise. */
export function pendingNotes(doc: Y.Doc, state: { isSynced: boolean; unsyncedChanges: number }): Note[] {
  if (state.isSynced && state.unsyncedChanges === 0) return [];
  return listNotes(doc);
}

/** Writes the pending notes back into the board, and returns how many notes changed. */
export function applyPending(doc: Y.Doc, pending: Note[]): number {
  return reapplyNotes(doc, pending);
}

// The wait before a page asks again for a board that is mid-reset.
const RESET_RETRY_MS = 1000;

/**
 * Sends each renewed token over the open socket, so the server moves its expiry and the board stays (ADR-0088).
 * A renewal before the server accepts the socket waits for that. Returns a remover.
 */
function sendRenewedTokens(provider: HocuspocusProvider, auth: SyncAuth): () => void {
  let stopped = false;
  let due = false;
  const send = async () => {
    due = !provider.isAuthenticated;
    if (due) return;
    // The provider would send an empty token, and the server would close the socket.
    const token = await auth.token().catch(() => "");
    if (token && !stopped && provider.isAuthenticated) await provider.sendToken();
  };
  provider.on("authenticated", () => {
    if (due) void send();
  });
  const unsubscribe = auth.onRenewed?.(() => void send());
  return () => {
    stopped = true;
    unsubscribe?.();
  };
}

export function createSync(
  boardName: string,
  auth?: SyncAuth,
  recovery?: { pending?: Note[]; onReset?: (pending: Note[]) => void; onRenew?: (pending: Note[]) => void },
): Sync {
  const doc = new Y.Doc();
  const offlineCopy = new IndexeddbPersistence(offlineCopyName(boardName, auth?.subject), doc);
  const refusal = createRefusal();
  let resetHandled = false;
  let resetRetry: ReturnType<typeof setTimeout> | undefined;
  let reappliedCount: number | null = recovery?.pending?.length ? null : 0;
  const reappliedListeners = new Set<() => void>();
  const setReapplied = (count: number) => {
    reappliedCount = count;
    for (const listener of reappliedListeners) listener();
  };
  const provider = new HocuspocusProvider({
    url: syncUrl(),
    name: boardName,
    document: doc,
    onClose: (data) => {
      refusal.onClose(data);
      const action = closeRecovery(data.event.reason);
      if (action && !resetHandled) {
        resetHandled = true;
        const pending = pendingNotes(doc, { isSynced: provider.isSynced, unsyncedChanges: provider.unsyncedChanges });
        if (action.clearOfflineCopy) void offlineCopy.clearData().finally(() => recovery?.onReset?.(pending));
        else recovery?.onRenew?.(pending);
      }
    },
    onAuthenticationFailed: (data) => {
      if (data.reason === BOARD_RESET) {
        // The server refuses the board until its old history unloads, so the page tries again soon.
        if (!resetHandled) {
          resetHandled = true;
          const pending = recovery?.pending?.length ? recovery.pending : listNotes(doc);
          resetRetry = setTimeout(() => void offlineCopy.clearData().finally(() => recovery?.onReset?.(pending)), RESET_RETRY_MS);
        }
        return;
      }
      refusal.onAuthenticationFailed(data);
      if (signsOut(data.reason)) auth?.onRefused();
    },
    ...(auth ? { token: auth.token } : {}),
  });
  if (recovery?.pending?.length) {
    const pending = recovery.pending;
    let applied = false;
    provider.on("synced", () => {
      if (applied) return;
      applied = true;
      setReapplied(applyPending(doc, pending));
    });
  }
  const stopRenewals = auth ? sendRenewedTokens(provider, auth) : () => {};
  // The provider's pagehide removes the own presence, so a return from the cache restores it (ADR-0032).
  const stopReturn = provider.awareness && typeof window !== "undefined" ? restorePresenceOnReturn(provider.awareness, window) : () => {};
  const flushes = new Set<() => void>();
  return {
    doc,
    provider,
    refusal,
    reapplied: () => reappliedCount,
    subscribeReapplied: (listener) => {
      reappliedListeners.add(listener);
      return () => reappliedListeners.delete(listener);
    },
    userId: auth?.subject,
    token: auth?.token,
    beforeDestroy: (flush) => {
      flushes.add(flush);
      return () => flushes.delete(flush);
    },
    destroy: () => {
      for (const flush of flushes) {
        try {
          flush();
        } catch {
          // One failing flush must not keep the board open.
        }
      }
      flushes.clear();
      clearTimeout(resetRetry);
      stopRenewals();
      stopReturn();
      provider.destroy();
      void offlineCopy.destroy();
      doc.destroy();
    },
  };
}

/** The refusal reason of this board page, updated when the server refuses it. */
export function useRefusal(refusal: Refusal): string | null {
  return useSyncExternalStore(refusal.subscribe, refusal.reason);
}

/** Connection status of the provider, updated on every status event. */
export function useConnectionStatus(provider: HocuspocusProvider): WebSocketStatus {
  const socket = provider.configuration.websocketProvider;
  return useSyncExternalStore(
    (onChange) => {
      provider.on("status", onChange);
      return () => provider.off("status", onChange);
    },
    () => socket.status,
  );
}

/**
 * What the page does when the server closes its board (ADR-0078, ADR-0083).
 * A reset clears the offline copy, because its history is gone. An expired token keeps it.
 * Both build a new provider, which asks for a fresh token.
 */
export function closeRecovery(reason: string | undefined): { clearOfflineCopy: boolean; kind: "reset" | "renew" } | null {
  if (reason === BOARD_RESET) return { clearOfflineCopy: true, kind: "reset" };
  if (reason === TOKEN_EXPIRED) return { clearOfflineCopy: false, kind: "renew" };
  return null;
}
