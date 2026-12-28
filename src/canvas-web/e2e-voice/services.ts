import { spawn, type ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { networkInterfaces, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SERVICE = fileURLToPath(new URL("../../proximity-server", import.meta.url));
/** The shipped list of apps, so the tests run with the shipped distances. */
const APPS_FILE = new URL("../../../deploy/proximity/apps.json", import.meta.url);
const KEPT_CHUNKS = 200;

/** A child process and what it printed last. */
export interface Program {
  child: ChildProcess;
  output: string[];
}

/** Starts a program, and keeps its output for the message of a failure. */
export function start(command: string, args: string[], cwd: string, env: Record<string, string>, output: string[] = []): Program {
  const child = spawn(command, args, { cwd, env: { PATH: process.env.PATH ?? "", ...env }, stdio: ["ignore", "pipe", "pipe"] });
  const keep = (text: string) => {
    output.push(text);
    if (output.length > KEPT_CHUNKS) output.shift();
  };
  for (const stream of [child.stdout, child.stderr]) stream.on("data", (data: Buffer) => keep(data.toString()));
  child.on("error", (error) => keep(String(error)));
  return { child, output };
}

/** Waits for the program's address to answer. A program that ends first fails with its output. */
export async function answers(url: string, { child, output }: Program): Promise<void> {
  for (let i = 0; i < 300; i++) {
    if (child.exitCode !== null || child.signalCode !== null) break;
    const ok = await fetch(url).then(
      (response) => response.ok,
      () => false,
    );
    if (ok) return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`${url} never answered\n${output.slice(-20).join("")}`);
}

export async function end({ child }: Program): Promise<void> {
  if (child.pid === undefined || child.exitCode !== null || child.signalCode !== null) return;
  const gone = once(child, "exit");
  child.kill("SIGTERM");
  const force = setTimeout(() => child.kill("SIGKILL"), 5000);
  await gone;
  clearTimeout(force);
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

export interface VoiceServicesOptions {
  /** The engine of the first test. It decides the address that LiveKit offers. */
  browser: string;
  ports: { service: number; media: number; mediaTcp: number; mediaUdp: number };
  /** The origins of the pages that may join. */
  origins: string[];
  issuer: string;
  /** Default: the address below the issuer. */
  jwksUrl?: string;
}

export interface VoiceServices {
  /** The address of proximity-server. */
  service: string;
  /** The address of LiveKit, for the page's policy. */
  media: string;
  /** Moves LiveKit to the network that this engine can reach. */
  serve(browser: string): Promise<void>;
  /** Stops proximity-server and starts it again on the same port. */
  restart(): Promise<void>;
  output(): string;
  stop(): Promise<void>;
}

/** Runs LiveKit and proximity-server on this machine, with new secrets in each run (ADR-0103). */
export async function startVoiceServices(options: VoiceServicesOptions): Promise<VoiceServices> {
  const binary = process.env.LIVEKIT_BIN;
  if (!binary) throw new Error("set LIVEKIT_BIN to livekit-server 1.14.1, which src/proximity-server/scripts/fetch-livekit.sh fetches");
  const { ports, origins, issuer, jwksUrl } = options;
  const service = `http://127.0.0.1:${ports.service}`;
  const media = `ws://127.0.0.1:${ports.media}`;
  const apiKey = `e2e-${randomBytes(6).toString("hex")}`;
  const apiSecret = randomBytes(32).toString("hex");

  const folder = await mkdtemp(join(tmpdir(), "canvas-web-voice-"));
  const list = JSON.parse(await readFile(APPS_FILE, "utf8")) as { apps: Record<string, { origins: string[] }> };
  list.apps.whiteboard!.origins = origins;
  const appsFile = join(folder, "apps.json");
  await writeFile(appsFile, JSON.stringify(list));

  const mediaOutput: string[] = [];
  const serviceOutput: string[] = [];

  const startMedia = async (network: string): Promise<Program> => {
    const env = {
      LIVEKIT_KEYS: `${apiKey}: ${apiSecret}`,
      LIVEKIT_CONFIG: `
port: ${ports.media}
bind_addresses: ["127.0.0.1"]
rtc: { tcp_port: ${ports.mediaTcp}, udp_port: ${ports.mediaUdp}, use_external_ip: false, ${network} }
room: { auto_create: false }
token_revocation: { enabled: true, ttl: 15m }
webhook: { api_key: ${apiKey}, urls: ["${service}/api/v1/livekit/webhook"] }
`,
    };
    const program = start(binary, [], folder, env, mediaOutput);
    await answers(`http://127.0.0.1:${ports.media}/`, program);
    return program;
  };
  const startService = async (): Promise<Program> => {
    const env = {
      PORT: String(ports.service),
      OIDC_ISSUER: issuer,
      ...(jwksUrl ? { OIDC_JWKS_URL: jwksUrl } : {}),
      APPS_FILE: appsFile,
      LIVEKIT_API_URL: `http://127.0.0.1:${ports.media}`,
      LIVEKIT_PUBLIC_URL: media,
      LIVEKIT_API_KEY: apiKey,
      LIVEKIT_API_SECRET: apiSecret,
    };
    const program = start(process.execPath, ["--experimental-strip-types", "src/main.ts"], SERVICE, env, serviceOutput);
    await answers(`${service}/healthz`, program);
    return program;
  };

  let network = mediaNetwork(options.browser);
  let mediaProgram = await startMedia(network);
  let serviceProgram = await startService().catch(async (error: unknown) => {
    await end(mediaProgram);
    throw error;
  });

  return {
    service,
    media,
    async serve(browser) {
      const next = mediaNetwork(browser);
      if (next === network) return;
      network = next;
      await end(mediaProgram);
      mediaProgram = await startMedia(network);
    },
    async restart() {
      await end(serviceProgram);
      serviceProgram = await startService();
    },
    output: () => ["--- LiveKit", mediaOutput.join(""), "--- proximity-server", serviceOutput.join("")].join("\n"),
    async stop() {
      await Promise.all([end(serviceProgram), end(mediaProgram)]);
      await rm(folder, { recursive: true, force: true });
    },
  };
}
