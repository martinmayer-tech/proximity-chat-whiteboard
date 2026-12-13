import { afterEach, describe, expect, it } from "vitest";
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import pino from "pino";
import WebSocket from "ws";
import * as Y from "yjs";
import { createSyncServer } from "../src/server.ts";

const cleanups: Array<() => Promise<void> | void> = [];

afterEach(async () => {
  while (cleanups.length) await cleanups.pop()?.();
});

function socketWithOrigin(origin: string | undefined): typeof WebSocket {
  return class extends WebSocket {
    constructor(url: string, protocols?: string | string[]) {
      super(url, protocols, origin ? { headers: { origin } } : {});
    }
  } as typeof WebSocket;
}

async function outcome(origin: string | undefined): Promise<"synced" | "refused"> {
  const server = createSyncServer({
    port: 0,
    allowedOrigins: ["http://127.0.0.1:5173"],
    auth: { disabled: true },
    logger: pino({ level: "silent" }),
  });
  await server.listen();
  cleanups.push(async () => {
    await server.destroy();
  });
  const websocket = new HocuspocusProviderWebsocket({
    url: `ws://127.0.0.1:${server.port}`,
    WebSocketPolyfill: socketWithOrigin(origin),
  });
  cleanups.push(() => websocket.destroy());
  return new Promise((resolve) => {
    const provider = new HocuspocusProvider({
      name: "board:origin",
      document: new Y.Doc(),
      websocketProvider: websocket,
      onSynced: () => resolve("synced"),
      onAuthenticationFailed: () => resolve("refused"),
    });
    cleanups.push(() => provider.destroy());
    provider.attach();
  });
}

describe("req-002-sync-server: origin check", () => {
  it("refuses a browser origin outside the allowlist", async () => {
    expect(await outcome("http://evil.example")).toBe("refused");
  });

  it("accepts an origin on the allowlist", async () => {
    expect(await outcome("http://127.0.0.1:5173")).toBe("synced");
  });

  it("accepts a client that sends no origin, such as a server tool", async () => {
    expect(await outcome(undefined)).toBe("synced");
  });
});
