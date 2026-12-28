import { spawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { ServerFrame } from "proximity-model";
import type WebSocketClient from "ws";
import { parseApps } from "../src/apps.ts";
import { buildService, stopOnce } from "../src/startup.ts";
import type { App } from "../src/types.ts";
import { APPS_JSON, BOARD_ORIGIN, closeCode, marker, OPEN_ORIGIN, recordingLogger, upgrade } from "./http-harness.ts";
import { startIssuer, type Issuer } from "./issuer.ts";
import { TwirpStub } from "./twirp-stub.ts";

const MAIN = fileURLToPath(new URL("../src/main.ts", import.meta.url));

function nextFrame(socket: WebSocketClient): Promise<ServerFrame> {
  return new Promise((resolve) => socket.once("message", (data) => resolve(JSON.parse((data as Buffer).toString()) as ServerFrame)));
}

describe("req-001-startup", () => {
  const [board] = parseApps(JSON.stringify(APPS_JSON)) as [App];
  let issuer: Issuer;
  let folder: string;
  let env: Record<string, string>;
  beforeAll(async () => {
    issuer = await startIssuer();
    folder = await mkdtemp(join(tmpdir(), "proximity-"));
    const file = join(folder, "apps.json");
    await writeFile(file, JSON.stringify(APPS_JSON));
    env = { PORT: "0", APPS_FILE: file, OIDC_ISSUER: issuer.settings.issuer, OIDC_JWKS_URL: issuer.settings.jwksUrl };
  });
  afterAll(async () => {
    await rm(folder, { recursive: true });
    await issuer.close();
  });

  it("runs a person from a ticket to a removal, with the real parts", async () => {
    const logs: string[] = [];
    const server = await buildService(env, recordingLogger(logs));
    await server.listen();
    try {
      const base = `http://127.0.0.1:${server.port}/api/v1/spaces/s1`;
      const headers = { Authorization: `Bearer ${await issuer.backend(board)}`, "Content-Type": "application/json" };
      const accessToken = await issuer.person(board, "ada");
      const issued = await fetch(`${base}/tickets`, { method: "POST", headers, body: JSON.stringify({ userId: "ada" }) });
      const { ticket } = (await issued.json()) as { ticket: string };

      const { socket } = await upgrade(server.port, "/api/v1/spaces/s1/live", { Origin: BOARD_ORIGIN });
      const welcome = nextFrame(socket!);
      socket!.send(JSON.stringify({ type: "join", accessToken, ticket, position: { x: 1, y: 2 } }));
      expect(await welcome).toMatchObject({ type: "welcome", userId: "ada", app: "board", space: "s1", voice: false });
      const listed = (await (await fetch(`${base}/people`, { headers })).json()) as { people: unknown[] };
      expect(listed.people).toMatchObject([{ userId: "ada", position: { x: 1, y: 2 }, voice: "off" }]);

      const message = nextFrame(socket!);
      const body = JSON.stringify({ agent: { id: "helper", name: "Helper" }, text: "hello", position: { x: 3, y: 4 } });
      expect((await fetch(`${base}/messages`, { method: "POST", headers, body })).status).toBe(201);
      expect(await message).toMatchObject({ type: "message", message: { text: "hello", from: { kind: "agent", id: "helper" } } });

      const code = closeCode(socket!);
      expect((await fetch(`${base}/people/ada`, { method: "DELETE", headers })).status).toBe(204);
      expect(await code).toBe(4403);

      const elsewhere = await upgrade(server.port, "/api/v1/spaces/s1/live", { Origin: OPEN_ORIGIN });
      const refused = closeCode(elsewhere.socket!);
      elsewhere.socket!.send(JSON.stringify({ type: "join", accessToken, ticket }));
      expect(await refused).toBe(4403);
      for (const hidden of [ticket, accessToken, "hello", "Helper"]) expect(logs.join("")).not.toContain(hidden);
    } finally {
      await server.close();
    }
  });

  it("turns voice on with all four LiveKit settings", async () => {
    const logs: string[] = [];
    const voice = {
      LIVEKIT_API_URL: "http://127.0.0.1:9",
      LIVEKIT_PUBLIC_URL: "ws://voice.test",
      LIVEKIT_API_KEY: "devkey",
      LIVEKIT_API_SECRET: randomBytes(32).toString("hex"),
    };
    const server = await buildService({ ...env, ...voice }, recordingLogger(logs));
    await server.listen();
    try {
      const answer = await fetch(`http://127.0.0.1:${server.port}/api/v1/livekit/webhook`, { method: "POST", body: "{}" });
      expect(answer.status).toBe(401);
      expect(logs.join("")).toContain('"apps":["board","lobby"],"voice":true');
      expect(logs.join("")).not.toContain(voice.LIVEKIT_API_SECRET);
    } finally {
      await server.close();
    }
  });

  const voiceEnv = (address: string) => ({
    LIVEKIT_API_URL: address,
    LIVEKIT_PUBLIC_URL: "ws://voice.test",
    LIVEKIT_API_KEY: "devkey",
    LIVEKIT_API_SECRET: randomBytes(32).toString("hex"),
  });

  it.each([
    ["true", 101],
    ["false", 429],
  ])("counts clients by the proxy's header with TRUST_PROXY=%s", async (value, status) => {
    const server = await buildService({ ...env, TRUST_PROXY: value }, recordingLogger([]));
    await server.listen();
    const open = async (client: string) => (await upgrade(server.port, "/api/v1/spaces/s1/live", { "X-Forwarded-For": client })).status;
    try {
      const first = await Promise.all(Array.from({ length: 50 }, () => open("198.51.100.1")));
      expect(new Set(first)).toEqual(new Set([101]));
      expect(await open("198.51.100.1")).toBe(429);
      expect(await open("198.51.100.2")).toBe(status);
    } finally {
      await server.close();
    }
  });

  it("clears the audio of an earlier run before it takes joins", async () => {
    const stub = new TwirpStub();
    const address = await stub.start();
    stub.replies.set("ListRooms", { status: 200, body: JSON.stringify({ rooms: [{ name: "board/s1" }] }) });
    stub.replies.set("ListParticipants", { status: 200, body: JSON.stringify({ participants: [{ identity: "leftover" }] }) });
    try {
      const server = await buildService({ ...env, ...voiceEnv(address) }, recordingLogger([]));
      expect(stub.calls.at(-1)).toMatchObject({ method: "RemoveParticipant", body: { room: "board/s1", identity: "leftover" } });
      await server.listen();
      await server.close();
    } finally {
      await stub.stop();
    }
  });

  it("starts although the audio server never answers", async () => {
    const stub = new TwirpStub();
    const address = await stub.start();
    stub.replies.set("ListRooms", "hang");
    try {
      const server = await buildService({ ...env, ...voiceEnv(address) }, recordingLogger([]), { firstSweepMs: 50 });
      await server.listen();
      expect((await fetch(`http://127.0.0.1:${server.port}/healthz`)).status).toBe(200);
      await server.close();
    } finally {
      await stub.stop();
    }
  });

  it("stops at a bad setting or a bad list of apps", async () => {
    const logger = recordingLogger([]);
    await expect(buildService({ ...env, PORT: "x" }, logger)).rejects.toThrow("invalid settings: PORT");
    const file = join(folder, "bad.json");
    await writeFile(file, "{}");
    await expect(buildService({ ...env, APPS_FILE: file }, logger)).rejects.toThrow("invalid apps file: apps");
  });

  it("runs a stop once", async () => {
    const signals: string[] = [];
    const stop = stopOnce((signal) => Promise.resolve(void signals.push(signal)));
    await Promise.all([stop("SIGTERM"), stop("SIGINT")]);
    expect(signals).toEqual(["SIGTERM"]);
  });

  /** Starts the real process, and collects its output and exit code. */
  function run(settings: Record<string, string>) {
    const child = spawn(process.execPath, ["--experimental-strip-types", MAIN], { env: { PATH: String(process.env.PATH), ...settings } });
    let output = "";
    const listening = new Promise<number>((resolve) =>
      child.stdout.on("data", (chunk: Buffer) => {
        output += String(chunk);
        const port = /"port":(\d+),"msg":"listening"/.exec(output)?.[1];
        if (port) resolve(Number(port));
      }),
    );
    const exit = new Promise<number | null>((resolve) => child.once("close", (code) => resolve(code)));
    return { child, listening, exit, output: () => output };
  }

  it("closes its sockets with 1012 on SIGTERM, and exits with 0", async () => {
    const process = run(env);
    const { socket } = await upgrade(await process.listening, "/api/v1/spaces/s1/live");
    const code = closeCode(socket!);
    process.child.kill("SIGTERM");
    expect(await code).toBe(1012);
    expect(await process.exit).toBe(0);
  }, 20_000);

  it("exits with 1 at a bad setting, and never prints its value", async () => {
    const bad = marker();
    const process = run({ ...env, OIDC_ISSUER: bad });
    expect(await process.exit).toBe(1);
    expect(process.output()).toContain("invalid settings: OIDC_ISSUER");
    expect(process.output()).not.toContain(bad);
  }, 20_000);
});
