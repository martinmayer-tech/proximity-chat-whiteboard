import { randomBytes, timingSafeEqual } from "node:crypto";
import { createSocket } from "node:dgram";
import { once } from "node:events";
import { createServer as createHttpServer, type IncomingMessage } from "node:http";
import { createServer, type AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mkdtemp, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { AUDIENCE, ISSUER, startIssuer } from "../../proximity-server/test/issuer.ts";
import { answers, end, start, startVoiceServices, type Program } from "./services.ts";

const PAGE_PACKAGE = fileURLToPath(new URL("..", import.meta.url));
const SYNC_PACKAGE = fileURLToPath(new URL("../../sync-server", import.meta.url));
const VITE = fileURLToPath(new URL("../node_modules/vite/bin/vite.js", import.meta.url));

export const CLIENT = "canvas-web";
const BACKEND = "whiteboard-backend";

export interface Stack {
  /** The dev server page, with its test hooks. */
  page: string;
  /** The production build under its policy. The first call builds it. */
  builtPage(): Promise<string>;
  /** The HTTP address of sync-server. */
  sync: string;
  /** The address of proximity-server. */
  service: string;
  /** The name that sessions carry. No page contacts it, because each session stays valid for an hour. */
  issuer: string;
  token(userId: string, name: string): Promise<string>;
  /** Stops proximity-server and starts it again. */
  restartService(): Promise<void>;
  /** What each server printed so far. */
  output(): string;
  stop(): Promise<void>;
}

async function freeTcpPort(): Promise<number> {
  const server = createServer().listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;
  server.close();
  await once(server, "close");
  return port;
}

async function freeUdpPort(): Promise<number> {
  const socket = createSocket("udp4").bind(0, "127.0.0.1");
  await once(socket, "listening");
  const { port } = socket.address();
  socket.close();
  return port;
}

/** The client id and secret of a client-credentials request, from the header or the form. */
async function credentials(request: IncomingMessage): Promise<{ id: string; secret: string }> {
  let body = "";
  for await (const chunk of request) body += String(chunk);
  const form = new URLSearchParams(body);
  if (form.get("grant_type") !== "client_credentials") return { id: "", secret: "" };
  const basic = /^Basic (.+)$/.exec(request.headers.authorization ?? "")?.[1];
  if (!basic) return { id: form.get("client_id") ?? "", secret: form.get("client_secret") ?? "" };
  const [id = "", secret = ""] = Buffer.from(basic, "base64").toString("utf8").split(":").map(decodeURIComponent);
  return { id, secret };
}

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/**
 * Runs the whole whiteboard with sign-in on: a key server in place of Keycloak, LiveKit, proximity-server,
 * sync-server, and the page. The e2e-auth suite covers the real Keycloak (ADR-0103).
 */
export async function startStack(browser: string): Promise<Stack> {
  const stops: (() => Promise<unknown>)[] = [];
  const stop = async () => {
    for (const each of stops.splice(0).reverse()) await each();
  };
  try {
    const [service, media, mediaTcp, mediaUdp, syncPort, pagePort, builtPort] = await Promise.all([freeTcpPort(), freeTcpPort(), freeTcpPort(), freeUdpPort(), freeTcpPort(), freeTcpPort(), freeTcpPort()]);
    const page = `http://127.0.0.1:${pagePort}`;
    const built = `http://127.0.0.1:${builtPort}`;
    const sync = `http://127.0.0.1:${syncPort}`;
    const folder = await mkdtemp(join(tmpdir(), "canvas-web-built-"));
    stops.push(() => rm(folder, { recursive: true, force: true }));

    const issuer = await startIssuer();
    stops.push(() => issuer.close());

    // Keycloak's token address, for the one confidential client.
    const backendSecret = randomBytes(24).toString("hex");
    const tokens = createHttpServer((request, response) => {
      void credentials(request).then(async ({ id, secret }) => {
        const good = id === BACKEND && same(secret, backendSecret);
        response.writeHead(good ? 200 : 401, { "Content-Type": "application/json" });
        const answer = good ? { access_token: await issuer.token(BACKEND, "service-account-whiteboard", { audience: AUDIENCE }), expires_in: 300, token_type: "Bearer" } : { error: "invalid_client" };
        response.end(JSON.stringify(answer));
      });
    }).listen(0, "127.0.0.1");
    await once(tokens, "listening");
    stops.push(async () => {
      tokens.closeAllConnections();
      await new Promise((resolve) => tokens.close(resolve));
    });

    const origins = [page, built];
    const { jwksUrl } = issuer.settings;
    const voice = await startVoiceServices({ browser, ports: { service, media, mediaTcp, mediaUdp }, origins, issuer: ISSUER, jwksUrl });
    stops.push(() => voice.stop());

    const syncServer = start(process.execPath, ["--experimental-strip-types", "src/main.ts"], SYNC_PACKAGE, {
      PORT: String(syncPort),
      ALLOWED_ORIGINS: origins.join(","),
      OIDC_ISSUER: ISSUER,
      OIDC_JWKS_URL: jwksUrl,
      OIDC_TOKEN_URL: `http://127.0.0.1:${(tokens.address() as AddressInfo).port}/token`,
      PROXIMITY_URL: voice.service,
      PROXIMITY_CLIENT_SECRET: backendSecret,
    });
    stops.push(() => end(syncServer));
    await answers(`${sync}/healthz`, syncServer);

    const pageEnv = {
      VITE_SYNC_URL: `ws://127.0.0.1:${syncPort}`,
      VITE_OIDC_AUTHORITY: ISSUER,
      VITE_OIDC_CLIENT_ID: CLIENT,
      VITE_PROXIMITY_URL: voice.service,
      VITE_LIVEKIT_URL: voice.media,
    };
    const vite = (...args: string[]): Program => start(process.execPath, [VITE, ...args], PAGE_PACKAGE, pageEnv);
    const devServer = vite("--port", String(pagePort), "--strictPort");
    stops.push(() => end(devServer));
    await answers(page, devServer);

    const build = async (): Promise<string> => {
      const builder = vite("build", "--outDir", folder, "--emptyOutDir");
      const [code] = (await once(builder.child, "exit")) as [number | null];
      if (code !== 0) throw new Error(`the page did not build\n${builder.output.join("")}`);
      const preview = vite("preview", "--outDir", folder, "--host", "127.0.0.1", "--port", String(builtPort), "--strictPort");
      stops.push(() => end(preview));
      await answers(built, preview);
      return built;
    };
    let builtPage: Promise<string> | undefined;

    return {
      page,
      builtPage: () => (builtPage ??= build()),
      sync,
      service: voice.service,
      issuer: ISSUER,
      token: (userId, name) => issuer.token(CLIENT, userId, { name, audience: ["sync-server", AUDIENCE], expires: "1h" }),
      restartService: () => voice.restart(),
      output: () => [voice.output(), "--- sync-server", syncServer.output.join(""), "--- vite", devServer.output.join("")].join("\n"),
      stop,
    };
  } catch (error) {
    await stop();
    throw error;
  }
}
