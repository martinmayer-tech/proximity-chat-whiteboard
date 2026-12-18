import { HocuspocusProvider, WebSocketStatus } from "@hocuspocus/provider";
import { useSyncExternalStore } from "react";
import { IndexeddbPersistence } from "y-indexeddb";
import { offlineCopyName } from "./offline-copy.ts";
import * as Y from "yjs";
import { createRefusal, signsOut, type Refusal } from "./notices.ts";
import { restorePresenceOnReturn } from "./presence-return.ts";
import { syncUrlFrom } from "./settings.ts";

export interface Sync {
  doc: Y.Doc;
  provider: HocuspocusProvider;
  /** The server's refusal of this board, if any (ADR-0020). */
  refusal: Refusal;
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
  /** The signed-in account's subject, which names its offline copy (ADR-0049). */
  subject: string;
}

export function createSync(boardName: string, auth?: SyncAuth): Sync {
  const doc = new Y.Doc();
  const offlineCopy = new IndexeddbPersistence(offlineCopyName(boardName, auth?.subject), doc);
  const refusal = createRefusal();
  const provider = new HocuspocusProvider({
    url: syncUrl(),
    name: boardName,
    document: doc,
    onClose: refusal.onClose,
    onAuthenticationFailed: (data) => {
      refusal.onAuthenticationFailed(data);
      if (signsOut(data.reason)) auth?.onRefused();
    },
    ...(auth ? { token: auth.token } : {}),
  });
  // The provider's pagehide removes the own presence, so a return from the cache restores it (ADR-0032).
  const stopReturn = provider.awareness && typeof window !== "undefined" ? restorePresenceOnReturn(provider.awareness, window) : () => {};
  const flushes = new Set<() => void>();
  return {
    doc,
    provider,
    refusal,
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
