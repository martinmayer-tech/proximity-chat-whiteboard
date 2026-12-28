import { createServer, type Server as HttpServer } from "node:http";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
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

async function connect(server: SyncServer, tokenValue: string, board = "board:alpha"): Promise<HocuspocusProvider> {
  if (tokenValue) await admit(members, tokenValue, board.replace("board:", ""));
  const websocket = new HocuspocusProviderWebsocket({ url: `ws://127.0.0.1:${server.port}`, WebSocketPolyfill: WebSocket });
  cleanups.push(() => websocket.destroy());
  const provider = new HocuspocusProvider({ name: board, document: new Y.Doc(), websocketProvider: websocket, token: tokenValue });
  cleanups.push(() => provider.destroy());
  await new Promise<void>((resolve) => {
    provider.on("synced", () => resolve());
    provider.attach();
  });
  return provider;
}

/** Collects the signals a provider receives. */
function inbox(provider: HocuspocusProvider): string[] {
  const received: string[] = [];
  provider.on("stateless", ({ payload }: { payload: string }) => received.push(payload));
  return received;
}

/** Joins voice and waits until `observer` sees it, so the server holds the state. */
async function joinVoice(provider: HocuspocusProvider, observer?: HocuspocusProvider): Promise<void> {
  provider.awareness!.setLocalState({ cursor: null, voice: { muted: false } });
  const id = provider.awareness!.clientID;
  const target = observer ?? provider;
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("voice state never arrived")), 1000);
    const check = () => {
      const state = target.awareness!.getStates().get(id) as { voice?: unknown } | undefined;
      if (state?.voice) {
        clearTimeout(timer);
        target.awareness!.off("change", check);
        resolve();
      }
    };
    target.awareness!.on("change", check);
    check();
  });
}

const settle = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));
const offer = (to: number, sdp = "v=0") => JSON.stringify({ t: "signal", to, data: { description: { type: "offer", sdp } } });
const logs = () => logLines.map((line) => JSON.parse(line) as Record<string, unknown>);

describe("req-002-signal-relay: signals between voice peers", () => {
  it("AC-1: a signal reaches only its target, stamped with the sender id", async () => {
    const server = await startServer();
    const a = await connect(server, await token("user-a", "Ada"));
    const b = await connect(server, await token("user-b", "Bea"));
    const c = await connect(server, await token("user-c", "Cy"), "board:beta");
    const toB = inbox(b);
    const toC = inbox(c);
    await joinVoice(a, b);
    await joinVoice(b, a);
    await joinVoice(c);
    a.sendStateless(offer(b.awareness!.clientID));
    a.sendStateless(offer(c.awareness!.clientID));
    await settle();
    expect(toB.map((text): unknown => JSON.parse(text))).toEqual([
      { t: "signal", from: a.awareness!.clientID, data: { description: { type: "offer", sdp: "v=0" } } },
    ]);
    expect(toC).toEqual([]);
    expect(logs().find((line) => line.msg === "signal-dropped")?.reason).toBe("no-target");
  });

  it("AC-2: unsolicited, malformed, and unknown-target signals get dropped and logged", async () => {
    const server = await startServer();
    const a = await connect(server, await token("user-a", "Ada"));
    const b = await connect(server, await token("user-b", "Bea"));
    b.awareness!.setLocalState({ cursor: null });
    const toB = inbox(b);
    await joinVoice(a, b);
    a.sendStateless(offer(b.awareness!.clientID));
    a.sendStateless("{bad json");
    a.sendStateless(offer(123456789));
    await settle();
    expect(toB).toEqual([]);
    const dropped = logs().filter((line) => line.msg === "signal-dropped");
    expect(dropped.map((line) => line.reason).sort()).toEqual(["malformed", "no-target", "not-in-voice"]);
    expect(dropped.every((line) => line.documentName === "board:alpha" && line.level === 40)).toBe(true);
    expect(logLines.join("\n")).not.toContain("v=0");
    expect(logLines.join("\n")).not.toContain("Ada");
  });

  it("AC-3: rate caps hold signals to 60 and awareness updates to 30 per second", async () => {
    const server = await startServer();
    const a = await connect(server, await token("user-a", "Ada"));
    const b = await connect(server, await token("user-b", "Bea"));
    await joinVoice(a, b);
    await joinVoice(b, a);
    await settle(1100);
    const toB = inbox(b);
    let updatesFromA = 0;
    const idA = a.awareness!.clientID;
    b.awareness!.on("update", ({ updated }: { updated: number[] }) => {
      if (updated.includes(idA)) updatesFromA++;
    });
    const started = performance.now();
    for (let i = 0; i < 100; i++) {
      a.sendStateless(offer(b.awareness!.clientID, `v=${i}`));
      a.awareness!.setLocalStateField("cursor", { x: i, y: i });
    }
    expect(performance.now() - started).toBeLessThan(1000);
    await settle(300);
    expect(toB.length).toBeGreaterThan(0);
    expect(toB.length).toBeLessThanOrEqual(60);
    expect(updatesFromA).toBeGreaterThan(0);
    expect(updatesFromA).toBeLessThanOrEqual(30);
    const limited = logs().filter((line) => line.msg === "rate-limited");
    expect(limited.map((line) => line.kind).sort()).toEqual(["awareness", "signal"]);
  });

  // Stryker instruments the code, so speed checks skip under mutation runs (ADR-0082).
  it.skipIf(process.env.STRYKER_MUTATOR_WORKER !== undefined)("NFR-002: a signal reaches its target within 100 ms at the 95th percentile", async () => {
    const server = await startServer();
    const a = await connect(server, await token("user-a", "Ada"));
    const b = await connect(server, await token("user-b", "Bea"));
    await joinVoice(a, b);
    await joinVoice(b, a);
    const times: number[] = [];
    for (let i = 0; i < 20; i++) {
      const started = performance.now();
      await new Promise<void>((resolve) => {
        const onMessage = ({ payload }: { payload: string }) => {
          if (!payload.includes(`v=${i}"`)) return;
          b.off("stateless", onMessage);
          resolve();
        };
        b.on("stateless", onMessage);
        a.sendStateless(offer(b.awareness!.clientID, `v=${i}`));
      });
      times.push(performance.now() - started);
    }
    times.sort((p, q) => p - q);
    expect(times[Math.ceil(times.length * 0.95) - 1]).toBeLessThan(100);
  });
});
