import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { type AddressInfo, connect, createServer, type Socket } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ServerFrame } from "proximity-model";
import { parseApps } from "../src/apps.ts";
import { buildService } from "../src/startup.ts";
import type { App } from "../src/types.ts";
import { APPS_JSON, BOARD_ORIGIN, recordingLogger } from "../test/http-harness.ts";
import { startIssuer } from "../test/issuer.ts";
import { connectLive, type LiveClient } from "../test/live-client.ts";
import type { LiveKit } from "./livekit.ts";

export interface Service {
  board: App;
  logs: string[];
  /** While true, every call from the service to LiveKit's API fails. The media paths stay up. */
  setOutage(down: boolean): void;
  /** Gets a ticket through the backend, and joins with it. */
  enter(userId: string, space: string): Promise<LiveClient & { peerId: string }>;
  /** Removes the person through the backend's route. Gives the status. */
  remove(userId: string, space: string): Promise<number>;
  stop(): Promise<void>;
}

/** Passes bytes on to LiveKit, so a check can cut the service off from it. */
async function startGate(target: number) {
  const open = new Set<Socket>();
  let down = false;
  const server = createServer((client) => {
    client.on("error", () => client.destroy());
    if (down) return void client.destroy();
    const upstream = connect(target, "127.0.0.1");
    upstream.on("error", () => client.destroy());
    client.on("close", () => {
      open.delete(client);
      upstream.destroy();
    });
    open.add(client);
    client.pipe(upstream).pipe(client);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const drop = () => {
    for (const client of open) client.destroy();
  };
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    set(value: boolean) {
      down = value;
      if (down) drop();
    },
    stop() {
      drop();
      return new Promise((resolve) => server.close(resolve));
    },
  };
}

/** Builds the whole service from its settings, on a real LiveKit. */
export async function startService(live: LiveKit, options: { sweepMs: number }): Promise<Service> {
  const issuer = await startIssuer();
  const gate = await startGate(Number(new URL(live.apiUrl).port));
  const folder = await mkdtemp(join(tmpdir(), "proximity-"));
  const file = join(folder, "apps.json");
  await writeFile(file, JSON.stringify(APPS_JSON));
  const logs: string[] = [];
  const env = {
    PORT: "0",
    APPS_FILE: file,
    OIDC_ISSUER: issuer.settings.issuer,
    OIDC_JWKS_URL: issuer.settings.jwksUrl,
    LIVEKIT_API_URL: gate.url,
    LIVEKIT_PUBLIC_URL: live.publicUrl,
    LIVEKIT_API_KEY: live.apiKey,
    LIVEKIT_API_SECRET: live.apiSecret,
  };
  const server = await buildService(env, recordingLogger(logs), options);
  await server.listen();
  live.forwardTo = `http://127.0.0.1:${server.port}/api/v1/livekit/webhook`;
  const [board] = parseApps(JSON.stringify(APPS_JSON)) as [App];
  const path = (space: string) => `127.0.0.1:${server.port}/api/v1/spaces/${space}`;
  const headers = { authorization: `Bearer ${await issuer.backend(board)}`, "content-type": "application/json" };
  return {
    board,
    logs,
    setOutage: (down) => gate.set(down),
    async enter(userId, space) {
      const reply = await fetch(`http://${path(space)}/tickets`, { method: "POST", headers, body: JSON.stringify({ userId }) });
      const { ticket } = (await reply.json()) as { ticket: string };
      const client = await connectLive(`ws://${path(space)}/live`, { origin: BOARD_ORIGIN });
      client.send({ type: "join", accessToken: await issuer.person(board, userId), ticket });
      const { peerId } = (await client.next("welcome")) satisfies ServerFrame;
      return { ...client, peerId };
    },
    remove: async (userId, space) => (await fetch(`http://${path(space)}/people/${userId}`, { method: "DELETE", headers })).status,
    async stop() {
      live.forwardTo = undefined;
      await server.close();
      await gate.stop();
      await issuer.close();
      await rm(folder, { recursive: true });
    },
  };
}
