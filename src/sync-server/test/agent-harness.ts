import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import pino from "pino";
import WebSocket from "ws";
import * as Y from "yjs";
import { createMemoryMembership, type MembershipStore } from "../src/membership.ts";
import { createSyncServer, type SyncServer, type SyncServerOptions } from "../src/server.ts";
import { admit } from "./admit.ts";
import { startPersonIssuer, testSecret, type PersonIssuer } from "./person-tokens.ts";

/** A sync server with agent tokens on, a stand-in for Keycloak, and helpers for people and agents. */
export interface AgentHarness {
  server: SyncServer;
  issuer: PersonIssuer;
  base: string;
  members: MembershipStore;
  /** Makes the person a member of the board, or its owner when it has none, as an invite does. */
  admit: (person: string, board?: string) => Promise<void>;
  /** Issues a token after `admit` for each board, since only a member may issue one (ADR-0093). */
  issue: (person: string, access: "read" | "write", boards?: string[]) => Promise<{ id: string; token: string }>;
  revoke(person: string, id: string): Promise<number>;
  join(board: string, token: string): Promise<Y.Doc>;
  close: () => Promise<void>;
}

export async function startAgentHarness(options: Partial<SyncServerOptions> = {}): Promise<AgentHarness> {
  const issuer = await startPersonIssuer();
  const members = options.members ?? options.store?.members ?? createMemoryMembership();
  const server = createSyncServer({
    port: 0,
    members,
    logger: pino({ level: "silent" }),
    auth: issuer.settings,
    agentTokenSecret: testSecret(),
    ...options,
  });
  await server.listen();
  const base = `http://127.0.0.1:${server.port}`;
  const cleanups: Array<() => void> = [];
  return {
    server,
    issuer,
    base,
    members,
    admit: (person, board) => admit(members, person, board),
    async issue(person, access, boards = ["alpha"]) {
      for (const board of boards) await admit(members, person, board);
      const response = await fetch(`${base}/api/v1/agent-tokens`, {
        method: "POST",
        headers: { Authorization: `Bearer ${person}`, "Content-Type": "application/json" },
        body: JSON.stringify({ name: "agent", boards, access }),
      });
      if (response.status !== 201) throw new Error(`issue failed: ${response.status}`);
      return (await response.json()) as { id: string; token: string };
    },
    async revoke(person, id) {
      const response = await fetch(`${base}/api/v1/agent-tokens/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${person}` },
      });
      return response.status;
    },
    join(board, token) {
      const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${server.port}`, WebSocketPolyfill: WebSocket });
      const doc = new Y.Doc();
      return new Promise((resolve, reject) => {
        const provider = new HocuspocusProvider({
          name: `board:${board}`,
          document: doc,
          websocketProvider: websocket,
          token,
          onSynced: () => resolve(doc),
          onAuthenticationFailed: ({ reason }) => reject(new Error(reason)),
        });
        cleanups.push(() => {
          provider.destroy();
          websocket.destroy();
        });
        provider.attach();
      });
    },
    async close() {
      for (const cleanup of cleanups.splice(0)) cleanup();
      await server.destroy();
      await issuer.close();
    },
  };
}

export async function waitFor(check: () => boolean, ms: number): Promise<boolean> {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (check()) return true;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  return check();
}
