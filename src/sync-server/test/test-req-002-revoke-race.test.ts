import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { afterEach, describe, expect, it, vi } from "vitest";
import WebSocket from "ws";
import * as Y from "yjs";
import type { AgentTokenRecord } from "../src/agent-tokens.ts";
import { createMemoryTokenStore, type AgentTokenStore } from "../src/token-store.ts";
import { createMemoryMembership } from "../src/membership.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { openStream } from "./stream-client.ts";

const cleanups: Array<() => unknown> = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Once armed, runs `after` straight after the next token read, which still returns the live record. */
async function startRacing(after: (tokens: AgentTokenStore, record: AgentTokenRecord) => unknown) {
  const tokens = createMemoryTokenStore();
  let armed = false;
  let down = false;
  const h: AgentHarness = await startAgentHarness({
    store: {
      fetch: () => Promise.resolve(null),
      store: () => Promise.resolve(),
      close: () => Promise.resolve(),
      members: createMemoryMembership(),
      agentTokens: {
        ...tokens,
        async get(id) {
          if (down) throw new Error("database down");
          const record = await tokens.get(id);
          if (armed && record) {
            armed = false;
            await after(tokens, record);
          }
          return record;
        },
      },
    },
  });
  cleanups.push(() => h.close());
  const { token } = await h.issue(await h.issuer.token("ada"), "write");
  return { h, token, arm: () => (armed = true), fail: () => (down = true) };
}

/** Joins as an agent. `sockets` holds each close of the socket below the board. */
function joinAgent(h: AgentHarness, token: string) {
  const boards: string[] = [];
  const sockets: string[] = [];
  const websocket = new HocuspocusProviderWebsocket({
    url: `ws://127.0.0.1:${h.server.port}`,
    WebSocketPolyfill: WebSocket,
    onClose: ({ event }) => void sockets.push(`${event.code}:${event.reason}`),
  });
  const provider = new HocuspocusProvider({
    name: "board:alpha",
    document: new Y.Doc(),
    websocketProvider: websocket,
    token,
    onClose: ({ event }) => void boards.push(event.reason),
  });
  cleanups.push(() => {
    provider.destroy();
    websocket.destroy();
  });
  provider.attach();
  return { boards, sockets, provider };
}

describe("req-002-revoke-race: a revoke while an agent joins", () => {
  it("AC-3: closes the socket once it joins the board", async () => {
    const race = await startRacing((tokens, record) => tokens.revoke(record.ownerId, record.id));
    race.arm();
    const agent = joinAgent(race.h, race.token);
    await vi.waitFor(() => expect(agent.sockets[0]).toBe("4401:token-revoked"), { timeout: 1500 });
    expect(agent.boards[0]).toBe("token-revoked");
  });

  it("AC-3: a second check that can't run closes the socket as an outage", async () => {
    const race = await startRacing(() => race.fail());
    race.arm();
    const agent = joinAgent(race.h, race.token);
    await vi.waitFor(() => expect(agent.sockets[0]).toBe("4503:auth-unavailable"), { timeout: 1500 });
    expect(agent.boards[0]).toBe("auth-unavailable");
  });

  it("AC-3: a live token keeps its socket", async () => {
    const race = await startRacing(() => undefined);
    const agent = joinAgent(race.h, race.token);
    await vi.waitFor(() => expect(agent.provider.isSynced).toBe(true));
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(agent.boards).toEqual([]);
    expect(agent.sockets).toEqual([]);
  });

  it("AC-3: an event stream whose second check can't run closes as an outage", async () => {
    const race = await startRacing(() => race.fail());
    race.arm();
    const stream = openStream(race.h, race.token);
    expect(await stream.closed).toEqual({ code: 4503, reason: "auth-unavailable" });
  });
});
