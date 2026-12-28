import { type ChildProcess, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createSocket } from "node:dgram";
import { readFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { type AddressInfo, createServer as createTcpServer } from "node:net";
import { fileURLToPath } from "node:url";
import { createAudio } from "../src/audio.ts";
import type { App, Audio, AudioRooms } from "../src/types.ts";

const CONFIG = fileURLToPath(new URL("../../../deploy/livekit/livekit.yaml", import.meta.url));
/** The name in the shipped file. The secret is new in each run. */
const KEY_NAME = "proximity";

export type Joined = Awaited<ReturnType<Audio["joined"]>>;

export interface LiveKit {
  apiUrl: string;
  publicUrl: string;
  apiKey: string;
  apiSecret: string;
  audio: Audio & AudioRooms;
  /** Every newcomer that LiveKit reported. */
  joined: Joined[];
  /** Where to pass each webhook on, such as to a whole service. */
  forwardTo: string | undefined;
  /** Failures of the webhook's signature check. */
  refused: unknown[];
  stop(): Promise<void>;
}

export const app = (id: string): App => ({
  id,
  clientId: "canvas-web",
  origins: ["http://localhost:5173"],
  entry: "open",
  distances: { reference: 300, fadeStart: 1500, silence: 2000, close: 2400 },
  nearest: 20,
  maxPeople: 100,
  maxVoice: 50,
  messages: { keep: 200, hours: 24, maxLength: 500, perWindow: 10, windowSeconds: 10 },
});

async function freeTcpPort(): Promise<number> {
  const server = createTcpServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function freeUdpPort(): Promise<number> {
  const socket = createSocket("udp4");
  await new Promise<void>((resolve) => socket.bind(0, "127.0.0.1", resolve));
  const { port } = socket.address();
  await new Promise<void>((resolve) => socket.close(resolve));
  return port;
}

/** Changes one line of the shipped file, and fails if the file no longer holds it. */
function swap(text: string, from: string, to: string): string {
  if (!text.includes(from)) throw new Error(`livekit.yaml no longer holds: ${from}`);
  return text.replace(from, to);
}

/** Starts LiveKit with the shipped config. Only the ports and addresses change, so the check covers that file. */
export async function startLiveKit(): Promise<LiveKit> {
  const binary = process.env.LIVEKIT_BIN;
  if (!binary) throw new Error("set LIVEKIT_BIN to the livekit-server binary (see scripts/fetch-livekit.sh)");
  const apiSecret = randomBytes(32).toString("hex");
  const [port, tcpPort, udpPort] = [await freeTcpPort(), await freeTcpPort(), await freeUdpPort()];
  const apiUrl = `http://127.0.0.1:${port}`;
  const publicUrl = `ws://127.0.0.1:${port}`;
  const audio = createAudio({ apiUrl, publicUrl, apiKey: KEY_NAME, apiSecret, logger: { warn: () => undefined } });

  const joined: Joined[] = [];
  const refused: unknown[] = [];
  const live: LiveKit = {
    apiUrl,
    publicUrl,
    apiKey: KEY_NAME,
    apiSecret,
    audio,
    joined,
    forwardTo: undefined,
    refused,
    stop: () => Promise.resolve(),
  };
  const hooks: Server = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on("data", (chunk: Buffer) => chunks.push(chunk));
    request.on("end", () => {
      const body = Buffer.concat(chunks).toString("utf8");
      const { authorization = "" } = request.headers;
      if (live.forwardTo) {
        const headers = { authorization, "content-type": "application/webhook+json" };
        fetch(live.forwardTo, { method: "POST", headers, body }).catch((err: unknown) => refused.push(err));
      }
      audio
        .joined(body, authorization)
        .then((newcomer) => newcomer && joined.push(newcomer))
        .catch((err: unknown) => refused.push(err))
        .finally(() => response.end());
    });
  });
  await new Promise<void>((resolve) => hooks.listen(0, "127.0.0.1", resolve));
  const hookPort = (hooks.address() as AddressInfo).port;

  let config = await readFile(CONFIG, "utf8");
  config = swap(config, "\nport: 7880\n", `\nport: ${port}\nbind_addresses: ["127.0.0.1"]\n`);
  config = swap(config, "\nrtc:\n", "\nrtc:\n  enable_loopback_candidate: true\n");
  config = swap(config, "tcp_port: 7881", `tcp_port: ${tcpPort}`);
  config = swap(config, "udp_port: 7882", `udp_port: ${udpPort}`);
  config = swap(config, "http://proximity-server:1300/", `http://127.0.0.1:${hookPort}/`);

  const child: ChildProcess = spawn(binary, ["--node-ip", "127.0.0.1"], {
    env: { PATH: process.env.PATH, LIVEKIT_CONFIG: config, LIVEKIT_KEYS: `${KEY_NAME}: ${apiSecret}` },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  const keep = (chunk: Buffer) => (log = (log + chunk.toString("utf8")).slice(-4000));
  child.stdout?.on("data", keep);
  child.stderr?.on("data", keep);
  let ended = false;
  const exit = new Promise<void>((resolve) => {
    const finish = () => {
      ended = true;
      resolve();
    };
    child.once("exit", finish);
    child.once("error", (err) => {
      log += err.message;
      finish();
    });
  });

  const stop = async () => {
    // LiveKit waits for its rooms to end after a soft signal, and these rooms have nothing to save.
    if (!ended) child.kill("SIGKILL");
    await exit;
    hooks.closeAllConnections();
    await new Promise((resolve) => hooks.close(resolve));
  };

  live.stop = stop;

  const healthy = () => fetch(apiUrl).then((reply) => reply.ok, () => false);
  const deadline = Date.now() + 15_000;
  while (!(await healthy())) {
    if (ended || Date.now() > deadline) {
      await stop();
      throw new Error(`LiveKit did not start:\n${log}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return live;
}
