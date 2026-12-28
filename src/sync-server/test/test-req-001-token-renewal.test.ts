import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { createNote, listNotes } from "board-model";
import { afterEach, describe, expect, it, vi } from "vitest";
import WebSocket from "ws";
import * as Y from "yjs";
import type { SyncServerOptions } from "../src/server.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { createFlakyStore } from "./flaky-store.ts";

const cleanups: Array<() => unknown> = [];

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

async function start(options: Partial<SyncServerOptions> = {}): Promise<AgentHarness> {
  const h = await startAgentHarness(options);
  cleanups.push(() => h.close());
  return h;
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const inSeconds = (seconds: number) => Math.floor(Date.now() / 1000) + seconds;

/** Joins with a token the test can swap, as the page does after a silent renew. */
async function join(h: AgentHarness, first: string) {
  let token = first;
  let opens = 0;
  const reasons: string[] = [];
  const doc = new Y.Doc();
  const websocket = new HocuspocusProviderWebsocket({
    url: `ws://127.0.0.1:${h.server.port}`,
    WebSocketPolyfill: WebSocket,
    onOpen: () => void opens++,
  });
  const provider = new HocuspocusProvider({
    name: "board:alpha",
    document: doc,
    websocketProvider: websocket,
    token: () => token,
    onClose: ({ event }) => void reasons.push(event.reason),
  });
  cleanups.push(() => {
    provider.destroy();
    websocket.destroy();
  });
  provider.attach();
  await vi.waitFor(() => expect(provider.isSynced).toBe(true), { timeout: 3000 });
  return {
    doc,
    reasons,
    opens: () => opens,
    async send(next: string) {
      token = next;
      await provider.sendToken();
    },
  };
}

describe("req-001-token-renewal: a renewed token keeps its socket", () => {
  it("AC-1: the same socket stays open past the old expiry and still syncs", async () => {
    const h = await start();
    const page = await join(h, await h.issuer.token("ada", inSeconds(3)));
    await page.send(await h.issuer.token("ada", inSeconds(60)));
    await pause(4000);
    expect(page.reasons).toEqual([]);
    expect(page.opens()).toBe(1);
    const bob = await h.issuer.token("bob");
    await h.admit(bob);
    const other = await join(h, bob);
    createNote(page.doc, { x: 1, y: 2, text: "still here" });
    await vi.waitFor(() => expect(listNotes(other.doc).map((note) => note.text)).toEqual(["still here"]));
  }, 15_000);

  it("AC-1: the socket closes at the expiry of the renewed token", async () => {
    const h = await start();
    const page = await join(h, await h.issuer.token("ada", inSeconds(2)));
    await page.send(await h.issuer.token("ada", inSeconds(4)));
    await pause(2300);
    expect(page.reasons).toEqual([]);
    await vi.waitFor(() => expect(page.reasons).toEqual(["token-expired"]), { timeout: 3000 });
  }, 15_000);
});

describe("req-001-token-renewal: a wrong token closes the socket", () => {
  it("AC-2: a token of another user", async () => {
    const h = await start();
    const page = await join(h, await h.issuer.token("ada"));
    // Mallory is a member too, so only the rule on switched users refuses the token.
    const mallory = await h.issuer.token("mallory");
    await h.admit(mallory);
    await page.send(mallory);
    await vi.waitFor(() => expect(page.reasons).toEqual(["unauthorised"]), { timeout: 1500 });
  });

  it("AC-2: an empty token", async () => {
    const h = await start();
    const page = await join(h, await h.issuer.token("ada"));
    await page.send("");
    await vi.waitFor(() => expect(page.reasons).toEqual(["unauthorised"]), { timeout: 1500 });
  });

  it("AC-2: an agent token on a person socket", async () => {
    const h = await start();
    const ada = await h.issuer.token("ada");
    const agent = await h.issue(ada, "write");
    const page = await join(h, ada);
    await page.send(agent.token);
    await vi.waitFor(() => expect(page.reasons).toEqual(["unauthorised"]), { timeout: 1500 });
  });

  it("AC-2: another token of the same owner on an agent socket", async () => {
    const h = await start();
    const ada = await h.issuer.token("ada");
    const first = await h.issue(ada, "read");
    const second = await h.issue(ada, "write");
    const agent = await join(h, first.token);
    await agent.send(first.token);
    await pause(200);
    expect(agent.reasons).toEqual([]);
    await agent.send(second.token);
    await vi.waitFor(() => expect(agent.reasons).toEqual(["unauthorised"]), { timeout: 3000 });
  });

  it("AC-2: a check that can't run keeps the socket until the old expiry", async () => {
    const flaky = createFlakyStore();
    const tokens = flaky.store.agentTokens;
    const expiresAt = new Date(Date.now() + 2500);
    const agentTokens = {
      ...tokens,
      async get(id: string) {
        const record = await tokens.get(id);
        return record && { ...record, expiresAt };
      },
    };
    const h = await start({ store: { ...flaky.store, agentTokens } });
    const issued = await h.issue(await h.issuer.token("ada"), "write");
    const agent = await join(h, issued.token);
    await pause(100);
    flaky.setFailing(true);
    await agent.send(issued.token);
    await pause(500);
    expect(agent.reasons).toEqual([]);
    await vi.waitFor(() => expect(agent.reasons).toEqual(["token-expired"]), { timeout: 3000 });
    flaky.setFailing(false);
  }, 10_000);
});
