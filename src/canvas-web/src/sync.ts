import { HocuspocusProvider, WebSocketStatus } from "@hocuspocus/provider";
import { useSyncExternalStore } from "react";
import { IndexeddbPersistence } from "y-indexeddb";
import * as Y from "yjs";
import { createRefusal, type Refusal } from "./notices.ts";

export interface Sync {
  doc: Y.Doc;
  provider: HocuspocusProvider;
  /** The server's refusal of this board, if any (ADR-0020). */
  refusal: Refusal;
  destroy: () => void;
}

function syncUrl(): string {
  return import.meta.env.VITE_SYNC_URL ?? `ws://${location.hostname}:1234`;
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
}

export function createSync(boardName: string, auth?: SyncAuth): Sync {
  const doc = new Y.Doc();
  const offlineCopy = new IndexeddbPersistence(boardName, doc);
  const refusal = createRefusal();
  const provider = new HocuspocusProvider({
    url: syncUrl(),
    name: boardName,
    document: doc,
    onClose: refusal.onClose,
    onAuthenticationFailed: (data) => {
      refusal.onAuthenticationFailed(data);
      auth?.onRefused();
    },
    ...(auth ? { token: auth.token } : {}),
  });
  return {
    doc,
    provider,
    refusal,
    destroy: () => {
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
