import { afterEach, describe, expect, it, vi } from "vitest";
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import WebSocket from "ws";
import * as Y from "yjs";
import { closeAtExpiry, MAX_TIMER_MS } from "../src/expiry.ts";
import { createMemoryTokenStore } from "../src/token-store.ts";
import { createMemoryMembership } from "../src/membership.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { openStream } from "./stream-client.ts";

const harnesses: AgentHarness[] = [];
afterEach(async () => {
  vi.useRealTimers();
  for (const h of harnesses.splice(0)) await h.close();
});

describe("req-002-token-expiry: the expiry timer", () => {
  it("AC-1: runs once at the expiry time, and cancel stops it", () => {
    vi.useFakeTimers({ now: 0 });
    const expired = vi.fn();
    closeAtExpiry(5000, expired);
    vi.advanceTimersByTime(4999);
    expect(expired).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(expired).toHaveBeenCalledTimes(1);
    const later = vi.fn();
    const cancel = closeAtExpiry(9000, later);
    cancel();
    vi.advanceTimersByTime(10_000);
    expect(later).not.toHaveBeenCalled();
  });

  it("AC-1: waits past the longest timer Node allows, as a 90-day agent token needs", () => {
    vi.useFakeTimers({ now: 0 });
    const expired = vi.fn();
    const expiresAt = MAX_TIMER_MS * 3 + 10;
    closeAtExpiry(expiresAt, expired);
    vi.advanceTimersByTime(MAX_TIMER_MS * 3);
    expect(expired).not.toHaveBeenCalled();
    vi.advanceTimersByTime(10);
    expect(expired).toHaveBeenCalledTimes(1);
  });

  it("AC-1: a token already past its expiry closes at once, and no expiry means no timer", () => {
    vi.useFakeTimers({ now: 10_000 });
    const expired = vi.fn();
    closeAtExpiry(5000, expired);
    vi.advanceTimersByTime(0);
    expect(expired).toHaveBeenCalledTimes(1);
    const never = vi.fn();
    closeAtExpiry(undefined, never);
    vi.advanceTimersByTime(MAX_TIMER_MS);
    expect(never).not.toHaveBeenCalled();
  });
});

describe("req-002-token-expiry: live connections close when their token expires", () => {
  /** A token store whose records expire 1.5 s after each read, so a test needn't wait days. */
  function shortLivedTokens() {
    const store = createMemoryTokenStore();
    const expiry = new Map<string, Date>();
    return {
      ...store,
      async get(id: string) {
        const record = await store.get(id);
        if (!record) return null;
        if (!expiry.has(id)) expiry.set(id, new Date(Date.now() + 1500));
        return { ...record, expiresAt: expiry.get(id)! };
      },
    };
  }

  it("AC-1: an agent WebSocket and event stream both close with token-expired", async () => {
    const memory = new Map<string, Uint8Array>();
    const h = await startAgentHarness({
      store: {
        fetch: (name) => Promise.resolve(memory.get(name) ?? null),
        store: (name, state) => {
          memory.set(name, state);
          return Promise.resolve();
        },
        members: createMemoryMembership(),
        agentTokens: shortLivedTokens(),
        close: () => Promise.resolve(),
      },
    });
    harnesses.push(h);
    const person = await h.issuer.token("user-1");
    const { token } = await h.issue(person, "write");
    const stream = openStream(h, token);
    await stream.opened;

    const reasons: string[] = [];
    const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${h.server.port}`, WebSocketPolyfill: WebSocket });
    const provider = new HocuspocusProvider({
      name: "board:alpha",
      document: new Y.Doc(),
      websocketProvider: websocket,
      token,
      onClose: ({ event }) => void reasons.push(event.reason),
    });
    provider.attach();

    const closed = await stream.closed;
    expect(closed).toEqual({ code: 4401, reason: "token-expired" });
    await vi.waitFor(() => expect(reasons).toContain("token-expired"), { timeout: 3000 });
    provider.destroy();
    websocket.destroy();
  });

  it("AC-1: a person WebSocket closes with token-expired when its token expires", async () => {
    const h = await startAgentHarness();
    harnesses.push(h);
    const person = await h.issuer.token("user-2", Math.floor(Date.now() / 1000) + 2);
    const reasons: string[] = [];
    const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${h.server.port}`, WebSocketPolyfill: WebSocket });
    const provider = new HocuspocusProvider({
      name: "board:beta",
      document: new Y.Doc(),
      websocketProvider: websocket,
      token: person,
      onClose: ({ event }) => void reasons.push(event.reason),
    });
    provider.attach();
    await vi.waitFor(() => expect(reasons).toContain("token-expired"), { timeout: 5000, interval: 50 });
    provider.destroy();
    websocket.destroy();
  });
});
