import { spawn } from "node:child_process";
import { createServer, type Server as HttpServer } from "node:http";
import { fileURLToPath } from "node:url";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { exportJWK, generateKeyPair, SignJWT, type CryptoKey } from "jose";
import pino from "pino";
import WebSocket from "ws";
import * as Y from "yjs";
import { createSyncServer, type SyncServer } from "../src/server.ts";

const MAIN = fileURLToPath(new URL("../src/main.ts", import.meta.url));
const ISSUER = "http://issuer.test/realms/whiteboard";
const AUDIENCE = "sync-server";

let jwksServer: HttpServer;
let jwksUrl: string;
let signingKey: CryptoKey;
let strangerKey: CryptoKey;
const cleanups: Array<() => Promise<void> | void> = [];
const logLines: string[] = [];
/** One parsed pino log line. */
type LogLine = Record<string, unknown>;

beforeAll(async () => {
  const pair = await generateKeyPair("RS256");
  signingKey = pair.privateKey;
  strangerKey = (await generateKeyPair("RS256")).privateKey;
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

interface TokenOptions {
  key?: CryptoKey;
  audience?: string;
  expiresIn?: string | number;
}

function token(options: TokenOptions = {}): Promise<string> {
  return new SignJWT({ name: "Ada Lovelace", preferred_username: "ada" })
    .setProtectedHeader({ alg: "RS256", kid: "test-key" })
    .setSubject("user-123")
    .setIssuer(ISSUER)
    .setAudience(options.audience ?? AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(options.expiresIn ?? "5m")
    .sign(options.key ?? signingKey);
}

async function startServer(): Promise<SyncServer> {
  const sink = { write: (line: string) => void logLines.push(line) };
  const server = createSyncServer({
    port: 0,
    logger: pino({ level: "info" }, sink),
    auth: { issuer: ISSUER, audience: AUDIENCE, jwksUrl },
  });
  await server.listen();
  cleanups.push(async () => {
    await server.destroy();
  });
  return server;
}

type Outcome = { result: "synced" } | { result: "refused"; reason: string };

function connect(server: SyncServer, tokenValue: string | null): Promise<Outcome> {
  const websocket = new HocuspocusProviderWebsocket({
    url: `ws://127.0.0.1:${server.port}`,
    WebSocketPolyfill: WebSocket,
  });
  cleanups.push(() => websocket.destroy());
  return new Promise((resolve) => {
    const provider = new HocuspocusProvider({
      name: "board:alpha",
      document: new Y.Doc(),
      websocketProvider: websocket,
      token: tokenValue,
      onSynced: () => resolve({ result: "synced" }),
      onAuthenticationFailed: ({ reason }) => resolve({ result: "refused", reason }),
    });
    cleanups.push(() => provider.destroy());
    provider.attach();
  });
}

describe("req-001-checked-connections: token checks", () => {
  it("AC-1: a valid token syncs and the connect line names the user", async () => {
    const server = await startServer();
    expect(await connect(server, await token())).toEqual({ result: "synced" });
    const connectLine = logLines.map((line) => JSON.parse(line) as LogLine).find((line) => line.msg === "connect");
    expect(connectLine?.userId).toBe("user-123");
    expect(logLines.join("\n")).not.toContain("Ada Lovelace");
  });

  it("AC-2: a missing, expired, forged, or wrong-audience token is refused", async () => {
    const server = await startServer();
    const expired = await token({ expiresIn: Math.floor(Date.now() / 1000) - 60 });
    const forged = await token({ key: strangerKey });
    const wrongAudience = await token({ audience: "account" });
    for (const bad of [null, expired, forged, wrongAudience]) {
      expect(await connect(server, bad)).toEqual({ result: "refused", reason: "unauthorised" });
    }
    const raw = logLines.join("\n");
    for (const bad of [expired, forged, wrongAudience]) expect(raw).not.toContain(bad);
  });

  // Stryker instruments the code, so speed checks skip under mutation runs (ADR-0082).
  it.skipIf(process.env.STRYKER_MUTATOR_WORKER !== undefined)("NFR-001: a token check with cached keys adds under 50 ms", async () => {
    const server = await startServer();
    await connect(server, await token());
    const valid = await token();
    const started = performance.now();
    expect(await connect(server, valid)).toEqual({ result: "synced" });
    expect(performance.now() - started).toBeLessThan(50);
  });

  it("AUTH_DISABLED=true wins over OIDC_ISSUER and logs a warning", async () => {
    const env: NodeJS.ProcessEnv = { ...process.env, PORT: "0", AUTH_DISABLED: "true", OIDC_ISSUER: ISSUER };
    delete env.DATABASE_URL;
    const child = spawn(process.execPath, ["--experimental-strip-types", MAIN], { env });
    let output = "";
    child.stdout.on("data", (chunk: Buffer) => (output += chunk.toString()));
    await new Promise<void>((resolve) => {
      const check = () => (output.includes('"msg":"listening"') ? resolve() : setTimeout(check, 20));
      check();
    });
    child.kill("SIGTERM");
    await new Promise((resolve) => child.on("exit", resolve));
    expect(output).toContain("AUTH_DISABLED is true");
    expect(output).not.toContain("token checks on");
  }, 15_000);

  it("AC-3: with no issuer and no AUTH_DISABLED, the server exits 1", async () => {
    const env: NodeJS.ProcessEnv = { ...process.env, PORT: "0" };
    delete env.OIDC_ISSUER;
    delete env.AUTH_DISABLED;
    delete env.DATABASE_URL;
    const child = spawn(process.execPath, ["--experimental-strip-types", MAIN], { env });
    let output = "";
    child.stdout.on("data", (chunk: Buffer) => (output += chunk.toString()));
    const code = await new Promise<number | null>((resolve) => child.on("exit", resolve));
    const lines = output.trim().split("\n").map((line) => JSON.parse(line) as { level: number });
    expect(code).toBe(1);
    expect(lines.some((line) => line.level === 50)).toBe(true);
  }, 15_000);
});
