import { createServer, type Server as HttpServer } from "node:http";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { colourForUser } from "board-model";
import { exportJWK, generateKeyPair, SignJWT, type CryptoKey } from "jose";
import pino from "pino";
import WebSocket from "ws";
import * as Y from "yjs";
import { createMemoryMembership } from "../src/membership.ts";
import { createSyncServer, type SyncServer } from "../src/server.ts";
import { admit } from "./admit.ts";

const ISSUER = "http://issuer.test/realms/whiteboard";
const AUDIENCE = "sync-server";

let jwksServer: HttpServer;
let jwksUrl: string;
let signingKey: CryptoKey;
const cleanups: Array<() => Promise<void> | void> = [];
const logLines: string[] = [];
/** One parsed pino log line. */
type LogLine = Record<string, unknown>;

beforeAll(async () => {
  const pair = await generateKeyPair("RS256");
  signingKey = pair.privateKey;
  const jwk = { ...(await exportJWK(pair.publicKey)), kid: "test-key", alg: "RS256", use: "sig" };
  jwksServer = createServer((_req, res) => {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ keys: [jwk] }));
  });
  await new Promise<void>((resolve) => jwksServer.listen(0, "127.0.0.1", resolve));
  const address = jwksServer.address();
  if (address === null || typeof address === "string") throw new Error("no port");
  jwksUrl = `http://127.0.0.1:${address.port}/certs`;
});

afterAll(() => new Promise<void>((resolve) => jwksServer.close(() => resolve())));

afterEach(async () => {
  while (cleanups.length) await cleanups.pop()?.();
  logLines.length = 0;
});

function token(sub: string, name: string): Promise<string> {
  return new SignJWT({ name })
    .setProtectedHeader({ alg: "RS256", kid: "test-key" })
    .setSubject(sub)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(signingKey);
}

let members = createMemoryMembership();

async function startServer(disabled = false): Promise<SyncServer> {
  members = createMemoryMembership();
  const sink = { write: (line: string) => void logLines.push(line) };
  const server = createSyncServer({
    port: 0,
    members,
    logger: pino({ level: "info" }, sink),
    auth: disabled ? { disabled: true } : { issuer: ISSUER, audience: AUDIENCE, jwksUrl },
  });
  await server.listen();
  cleanups.push(async () => {
    await server.destroy();
  });
  return server;
}

async function connect(server: SyncServer, tokenValue: string | null): Promise<HocuspocusProvider> {
  if (tokenValue) await admit(members, tokenValue, "alpha");
  const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${server.port}`, WebSocketPolyfill: WebSocket });
  cleanups.push(() => websocket.destroy());
  const provider = new HocuspocusProvider({
    name: "board:alpha",
    document: new Y.Doc(),
    websocketProvider: websocket,
    token: tokenValue,
  });
  cleanups.push(() => provider.destroy());
  await new Promise<void>((resolve) => {
    provider.on("synced", () => resolve());
    provider.attach();
  });
  return provider;
}

/** Resolves with the state of `clientId` as `observer` sees it, once `accept` holds. */
function seen(
  observer: HocuspocusProvider,
  clientId: number,
  accept: (state: Record<string, unknown> | undefined) => boolean,
  timeoutMs = 1000,
): Promise<Record<string, unknown> | undefined> {
  const awareness = observer.awareness!;
  return new Promise((resolve, reject) => {
    const check = () => {
      const state = awareness.getStates().get(clientId);
      if (!accept(state)) return;
      awareness.off("change", check);
      clearTimeout(timer);
      resolve(state);
    };
    const timer = setTimeout(() => {
      awareness.off("change", check);
      reject(new Error("timed out"));
    }, timeoutMs);
    awareness.on("change", check);
    check();
  });
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 200));

describe("req-002-stamped-presence: server-stamped awareness", () => {
  it("AC-1: a spoofed user gets replaced with the connection user", async () => {
    const server = await startServer();
    const a = await connect(server, await token("user-a", "Ada Lovelace"));
    const b = await connect(server, await token("user-b", "Grace Hopper"));
    a.awareness!.setLocalState({ user: { id: "user-b", name: "Grace Hopper", colour: "#000000" }, cursor: { x: 10, y: 20 } });
    const state = await seen(b, a.awareness!.clientID, (s) => s?.cursor !== undefined);
    expect(state).toEqual({
      user: { id: "user-a", name: "Ada Lovelace", colour: colourForUser("user-a") },
      cursor: { x: 10, y: 20 },
    });
  });

  it("AC-2: a malformed cursor, an oversized state, and a second client id never reach peers", async () => {
    const server = await startServer();
    const a = await connect(server, await token("user-a", "Ada Lovelace"));
    const b = await connect(server, await token("user-b", "Grace Hopper"));
    const awarenessA = a.awareness!;
    awarenessA.setLocalState({ cursor: { x: 1, y: 1 } });
    await seen(b, awarenessA.clientID, (s) => s?.cursor !== undefined);

    awarenessA.setLocalState({ cursor: { x: "evil", y: 1 } });
    awarenessA.setLocalState({ cursor: { x: 2, y: 2 }, pad: "x".repeat(2000) });
    const fakeId = awarenessA.clientID + 1;
    awarenessA.states.set(fakeId, { cursor: { x: 9, y: 9 } });
    awarenessA.meta.set(fakeId, { clock: 1, lastUpdated: Date.now() });
    awarenessA.emit("update", [{ added: [fakeId], updated: [], removed: [] }, "test"]);
    await settle();

    expect(b.awareness!.getStates().get(awarenessA.clientID)?.cursor).toEqual({ x: 1, y: 1 });
    expect(b.awareness!.getStates().has(fakeId)).toBe(false);
    const dropped = logLines.map((line) => JSON.parse(line) as LogLine).filter((line) => line.msg === "presence-dropped");
    expect(dropped.map((line) => line.reason).sort()).toEqual(["malformed", "other-client", "too-large"]);
    expect(dropped.every((line) => line.documentName === "board:alpha" && line.level === 40)).toBe(true);
    const raw = logLines.join("\n");
    expect(raw).not.toContain("Ada Lovelace");
    expect(raw).not.toContain("evil");
  });

  it("AC-2: the size cap counts UTF-8 bytes, not characters", async () => {
    const server = await startServer();
    const a = await connect(server, await token("user-a", "Ada Lovelace"));
    const b = await connect(server, await token("user-b", "Grace Hopper"));
    const awarenessA = a.awareness!;
    awarenessA.setLocalState({ cursor: { x: 1, y: 1 } });
    await seen(b, awarenessA.clientID, (s) => s?.cursor !== undefined);
    // 700 characters of JSON text, but 1400 bytes in UTF-8.
    awarenessA.setLocalState({ cursor: { x: 2, y: 2 }, pad: "é".repeat(700) });
    await settle();
    expect(b.awareness!.getStates().get(awarenessA.clientID)?.cursor).toEqual({ x: 1, y: 1 });
  });

  it("AC-3: one connection sends at most 30 updates a second, and the log says so once", async () => {
    const server = await startServer();
    const a = await connect(server, await token("user-a", "Ada Lovelace"));
    const b = await connect(server, await token("user-b", "Grace Hopper"));
    a.awareness!.setLocalState({ cursor: { x: 0, y: 0 } });
    const idA = a.awareness!.clientID;
    await seen(b, idA, (s) => s !== undefined);
    await new Promise((resolve) => setTimeout(resolve, 1100));
    let updates = 0;
    b.awareness!.on("update", ({ updated }: { updated: number[] }) => {
      if (updated.includes(idA)) updates++;
    });
    for (let i = 0; i < 100; i++) a.awareness!.setLocalStateField("cursor", { x: i, y: i });
    await settle();
    expect(updates).toBeGreaterThan(0);
    expect(updates).toBeLessThanOrEqual(30);
    const limited = logLines.map((line) => JSON.parse(line) as LogLine).filter((line) => line.msg === "rate-limited");
    expect(limited.map((line) => line.kind)).toEqual(["awareness"]);
  });

  // Stryker instruments the code, so speed checks skip under mutation runs (ADR-0082).
  it.skipIf(process.env.STRYKER_MUTATOR_WORKER !== undefined)("AC-3: the server relays each cursor move within 100 ms at the 95th percentile", async () => {
    const server = await startServer();
    const a = await connect(server, await token("user-a", "Ada Lovelace"));
    const b = await connect(server, await token("user-b", "Grace Hopper"));
    const times: number[] = [];
    for (let i = 0; i < 20; i++) {
      const started = performance.now();
      a.awareness!.setLocalStateField("cursor", { x: i, y: i });
      await seen(b, a.awareness!.clientID, (s) => (s?.cursor as { x: number } | undefined)?.x === i);
      times.push(performance.now() - started);
    }
    times.sort((p, q) => p - q);
    expect(times[Math.ceil(times.length * 0.95) - 1]).toBeLessThan(100);
  });

  it("auth-disabled mode names each connection Anonymous with its own id", async () => {
    const server = await startServer(true);
    const a = await connect(server, null);
    const b = await connect(server, null);
    a.awareness!.setLocalStateField("cursor", { x: 3, y: 4 });
    const state = await seen(b, a.awareness!.clientID, (s) => s?.cursor !== undefined);
    const id = `anonymous-${a.awareness!.clientID}`;
    expect(state).toEqual({ user: { id, name: "Anonymous", colour: colourForUser(id) }, cursor: { x: 3, y: 4 } });
  });

  it("req-003: a voice state of an old page reaches nobody", async () => {
    const server = await startServer();
    const a = await connect(server, await token("user-a", "Ada Lovelace"));
    const b = await connect(server, await token("user-b", "Grace Hopper"));
    a.awareness!.setLocalState({ cursor: { x: 3, y: 4 }, voice: { muted: false } });
    const state = await seen(b, a.awareness!.clientID, (s) => s !== undefined);
    expect(Object.keys(state ?? {}).sort()).toEqual(["cursor", "user"]);
  });

  it("a peer's cursor goes when the peer disconnects", async () => {
    const server = await startServer();
    const a = await connect(server, await token("user-a", "Ada Lovelace"));
    const b = await connect(server, await token("user-b", "Grace Hopper"));
    a.awareness!.setLocalStateField("cursor", { x: 3, y: 4 });
    const clientId = a.awareness!.clientID;
    await seen(b, clientId, (s) => s?.cursor !== undefined);
    a.destroy();
    await seen(b, clientId, (s) => s === undefined);
  });
});
