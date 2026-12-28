import { spawn, type ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createSocket } from "node:dgram";
import { once } from "node:events";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer, type AddressInfo } from "node:net";
import { networkInterfaces, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build, preview } from "vite";
import { AUDIENCE, startIssuer } from "../../proximity-server/test/issuer.ts";

const PACKAGE = fileURLToPath(new URL("..", import.meta.url));
const SERVICE = fileURLToPath(new URL("../../proximity-server", import.meta.url));

/** The floor is 2,000 by 1,200, so a person at one end can't hear the other end. */
export const DISTANCES = { reference: 200, fadeStart: 600, silence: 800, close: 900 };

const CLIENT = "sample-web";
const BACKEND = "sample-backend";

export interface Stack {
  /** The process ids, for a check of what each server uses. */
  pids(): { livekit: number; service: number };
  /** The sample page. */
  page: string;
  /** The service, on another origin. */
  service: string;
  token(userId: string, name: string): Promise<string>;
  /** The app's backend ends a person's access. */
  remove(space: string, userId: string): Promise<number>;
  /** Stops the service, waits, and starts it again on the same port. */
  restart(): Promise<void>;
  /** What LiveKit and the service printed so far. */
  output(): string;
  stop(): Promise<void>;
}

/**
 * The address LiveKit offers for audio. Firefox drops loopback paths, so it gets an address of this machine, on that
 * interface alone. The other engines keep the loopback: on a CI runner, Chromium did not always reach the other address.
 */
function mediaNetwork(browser: string): string {
  const loopback = "node_ip: 127.0.0.1, enable_loopback_candidate: true";
  if (browser !== "firefox") return loopback;
  for (const [name, addresses] of Object.entries(networkInterfaces())) {
    const found = addresses?.find(({ family, internal }) => family === "IPv4" && !internal);
    if (found) return `node_ip: ${found.address}, interfaces: { includes: ["${name}"] }`;
  }
  return loopback;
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

async function answers(url: string, child: ChildProcess, output: string[]): Promise<void> {
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) break;
    const ok = await fetch(url).then(
      (response) => response.ok,
      () => false,
    );
    if (ok) return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`${url} never answered\n${output.slice(-20).join("")}`);
}

/** Starts a program, and keeps its output for the message of a failed start. */
function start(command: string, args: string[], cwd: string, env: Record<string, string>): { child: ChildProcess; output: string[] } {
  const child = spawn(command, args, { cwd, env: { PATH: process.env.PATH ?? "", ...env }, stdio: ["ignore", "pipe", "pipe"] });
  const output: string[] = [];
  for (const stream of [child.stdout, child.stderr]) stream.on("data", (data: Buffer) => output.push(data.toString()));
  child.on("error", (error) => output.push(String(error)));
  return { child, output };
}

async function end(child: ChildProcess): Promise<void> {
  if (child.exitCode !== null || child.signalCode !== null) return;
  const gone = once(child, "exit");
  child.kill("SIGTERM");
  const force = setTimeout(() => child.kill("SIGKILL"), 5000);
  await gone;
  clearTimeout(force);
}

/** Runs the whole service on this machine: key server, LiveKit, proximity-server, and a built page, which is the sample unless `root` names another. */
export async function startStack(browser: string, root = join(PACKAGE, "sample")): Promise<Stack> {
  const binary = process.env.LIVEKIT_BIN;
  if (!binary) throw new Error("set LIVEKIT_BIN to the path of livekit-server 1.14.1");
  const [mediaPort, tcpPort, udpPort, port] = await Promise.all([freeTcpPort(), freeTcpPort(), freeUdpPort(), freeTcpPort()]);
  const folder = await mkdtemp(join(tmpdir(), "proximity-e2e-"));
  const issuer = await startIssuer();
  const service = `http://127.0.0.1:${port}`;

  await build({ root, configFile: join(PACKAGE, "vite.config.ts"), logLevel: "error", define: { "import.meta.env.VITE_DEBUG": '"1"' }, build: { outDir: join(folder, "sample") } });
  const web = await preview({ configFile: false, logLevel: "error", build: { outDir: join(folder, "sample") }, preview: { host: "127.0.0.1", port: 0 } });
  const page = `http://127.0.0.1:${(web.httpServer.address() as AddressInfo).port}`;

  const appsFile = join(folder, "apps.json");
  const app = { clientId: CLIENT, backendClientId: BACKEND, origins: [page], entry: "open", distances: DISTANCES };
  await writeFile(appsFile, JSON.stringify({ apps: { sample: app } }));

  const apiKey = `e2e-${randomBytes(6).toString("hex")}`;
  const apiSecret = randomBytes(32).toString("hex");
  const media = start(binary, [], folder, {
    LIVEKIT_KEYS: `${apiKey}: ${apiSecret}`,
    LIVEKIT_CONFIG: `
port: ${mediaPort}
bind_addresses: ["127.0.0.1"]
rtc: { tcp_port: ${tcpPort}, udp_port: ${udpPort}, use_external_ip: false, ${mediaNetwork(browser)} }
room: { auto_create: false }
token_revocation: { enabled: true, ttl: 15m }
webhook: { api_key: ${apiKey}, urls: ["${service}/api/v1/livekit/webhook"] }
`,
  });

  const serviceOutput: string[] = [];
  const startService = async () => {
    const running = start(process.execPath, ["--experimental-strip-types", "src/main.ts"], SERVICE, {
      PORT: String(port),
      OIDC_ISSUER: issuer.settings.issuer,
      OIDC_AUDIENCE: AUDIENCE,
      OIDC_JWKS_URL: issuer.settings.jwksUrl,
      APPS_FILE: appsFile,
      LIVEKIT_API_URL: `http://127.0.0.1:${mediaPort}`,
      LIVEKIT_PUBLIC_URL: `ws://127.0.0.1:${mediaPort}`,
      LIVEKIT_API_KEY: apiKey,
      LIVEKIT_API_SECRET: apiSecret,
    });
    await answers(`${service}/healthz`, running.child, running.output);
    running.child.stdout?.on("data", (data: Buffer) => serviceOutput.push(data.toString()));
    return running.child;
  };

  await answers(`http://127.0.0.1:${mediaPort}/`, media.child, media.output);
  let running = await startService();

  return {
    pids: () => ({ livekit: media.child.pid ?? 0, service: running.pid ?? 0 }),
    page,
    service,
    token: (userId, name) => issuer.token(CLIENT, userId, { name }),
    async remove(space, userId) {
      const headers = { Authorization: `Bearer ${await issuer.token(BACKEND, "service-sample")}` };
      return (await fetch(`${service}/api/v1/spaces/${space}/people/${userId}`, { method: "DELETE", headers })).status;
    },
    async restart() {
      await end(running);
      running = await startService();
    },
    output: () => ["--- LiveKit", media.output.slice(-200).join(""), "--- service", serviceOutput.slice(-50).join("")].join("\n"),
    async stop() {
      await Promise.all([end(running), end(media.child), web.close(), issuer.close()]);
      await rm(folder, { recursive: true, force: true });
    },
  };
}
