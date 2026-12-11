import { HocuspocusProvider, WebSocketStatus } from "@hocuspocus/provider";
import { useSyncExternalStore } from "react";
import { IndexeddbPersistence } from "y-indexeddb";
import * as Y from "yjs";

export interface Sync {
  doc: Y.Doc;
  provider: HocuspocusProvider;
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
  const provider = new HocuspocusProvider({
    url: syncUrl(),
    name: boardName,
    document: doc,
    ...(auth ? { token: auth.token, onAuthenticationFailed: auth.onRefused } : {}),
  });
  return {
    doc,
    provider,
    destroy: () => {
      provider.destroy();
      void offlineCopy.destroy();
      doc.destroy();
    },
  };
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
