import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import WebSocket from "ws";
import * as Y from "yjs";
import type { AgentHarness } from "./agent-harness.ts";

/** A person on a board over their own socket. `closed` holds the first close as `code:reason`. */
export interface BoardVisit {
  doc: Y.Doc;
  closed(): string;
  leave(): void;
}

/** Joins a board with an optional local state, as a browser with an offline copy does. */
export function visitBoard(harness: AgentHarness, board: string, token: string, doc = new Y.Doc()): Promise<BoardVisit> {
  const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${harness.server.port}`, WebSocketPolyfill: WebSocket });
  let closed = "";
  return new Promise((resolve, reject) => {
    const provider = new HocuspocusProvider({
      name: `board:${board}`,
      document: doc,
      websocketProvider: websocket,
      token,
      onClose: ({ event }) => {
        closed ||= `${event.code}:${event.reason}`;
      },
      onSynced: () =>
        resolve({
          doc,
          closed: () => closed,
          leave() {
            provider.destroy();
            websocket.destroy();
          },
        }),
      onAuthenticationFailed: ({ reason }) => reject(new Error(reason)),
    });
    provider.attach();
  });
}
