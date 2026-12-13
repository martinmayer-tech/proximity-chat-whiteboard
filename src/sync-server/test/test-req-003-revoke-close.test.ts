import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { afterEach, describe, expect, it } from "vitest";
import WebSocket from "ws";
import * as Y from "yjs";
import { startAgentHarness, waitFor, type AgentHarness } from "./agent-harness.ts";

let harness: AgentHarness | undefined;
const cleanups: Array<() => void> = [];

afterEach(async () => {
  for (const cleanup of cleanups.splice(0)) cleanup();
  await harness?.close();
  harness = undefined;
});

describe("req-003-revoke-close: a revoke closes the agent socket with 4401", () => {
  it("AC-1: the WebSocket closes with 4401 token-revoked within 1 s", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const { id, token } = await harness.issue(ada, "write");

    const websocket = new HocuspocusProviderWebsocket({
      url: `ws://127.0.0.1:${harness.server.port}`,
      WebSocketPolyfill: WebSocket,
      maxAttempts: 1,
    });
    const closes: Array<{ code: number; reason: string }> = [];
    websocket.on("close", ({ event }: { event: { code: number; reason: string } }) => closes.push({ code: event.code, reason: event.reason.toString() }));
    await new Promise<void>((resolve, reject) => {
      const provider = new HocuspocusProvider({
        name: "board:alpha",
        document: new Y.Doc(),
        websocketProvider: websocket,
        token,
        onSynced: () => resolve(),
        onAuthenticationFailed: ({ reason }) => reject(new Error(reason)),
      });
      cleanups.push(() => {
        provider.destroy();
        websocket.destroy();
      });
      provider.attach();
    });

    expect(await harness.revoke(ada, id)).toBe(204);
    expect(await waitFor(() => closes.length > 0, 1000)).toBe(true);
    expect(closes[0]).toEqual({ code: 4401, reason: "token-revoked" });
  });
});
