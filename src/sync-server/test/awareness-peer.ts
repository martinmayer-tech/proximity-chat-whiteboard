import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import WebSocket from "ws";
import * as Y from "yjs";
import type { AgentHarness } from "./agent-harness.ts";
import { waitFor } from "./agent-harness.ts";

/** One client on a board with its own socket, its awareness, and the stateless messages it got. */
export interface AwarenessPeer {
  provider: HocuspocusProvider;
  doc: Y.Doc;
  stateless: string[];
  closes: string[];
  /** The states this peer sees for other clients. */
  states(): Map<number, Record<string, unknown>>;
  leave(): void;
}

/** Joins `board:{board}`. A given `clientId` replaces the random one, as a hostile client can. */
export async function joinPeer(harness: AgentHarness, token: string, clientId?: number, board = "alpha"): Promise<AwarenessPeer> {
  const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${harness.server.port}`, WebSocketPolyfill: WebSocket });
  const doc = new Y.Doc();
  if (clientId !== undefined) doc.clientID = clientId;
  await harness.admit(token, board);
  const stateless: string[] = [];
  const closes: string[] = [];
  const provider = new HocuspocusProvider({
    name: `board:${board}`,
    document: doc,
    websocketProvider: websocket,
    token,
    onStateless: ({ payload }) => stateless.push(payload),
    onClose: ({ event }) => closes.push(`${event.code}:${event.reason}`),
  });
  provider.attach();
  if (!(await waitFor(() => provider.isSynced, 3000))) throw new Error("peer did not sync");
  return {
    provider,
    doc,
    stateless,
    closes,
    states: () => provider.awareness?.getStates() as Map<number, Record<string, unknown>>,
    leave() {
      provider.destroy();
      websocket.destroy();
    },
  };
}

export const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
