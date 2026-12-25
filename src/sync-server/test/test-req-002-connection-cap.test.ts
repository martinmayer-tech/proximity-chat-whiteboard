import pino from "pino";
import { afterEach, describe, expect, it } from "vitest";
import { createConnectionCount } from "../src/limits.ts";
import { createSyncServer } from "../src/server.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { authFrame, openWire, waitFor, type WireClient } from "./sync-wire.ts";

type SyncServer = ReturnType<typeof createSyncServer>;
const servers: SyncServer[] = [];
const wires: WireClient[] = [];
let harness: AgentHarness | undefined;

async function startServer(): Promise<SyncServer> {
  const server = createSyncServer({ port: 0, logger: pino({ level: "silent" }), auth: { disabled: true } });
  servers.push(server);
  await server.listen();
  return server;
}

afterEach(async () => {
  for (const client of wires.splice(0)) client.socket.terminate();
  for (const server of servers.splice(0)) await server.destroy();
  await harness?.close();
  harness = undefined;
});

/** Opens `count` board connections on a new socket with one token, and resolves the socket. */
async function openMany(port: number, token: string, prefix: string, count: number): Promise<WireClient> {
  const client = await openWire(port);
  wires.push(client);
  for (let i = 1; i <= count; i += 1) client.socket.send(authFrame(`board:alpha\0${prefix}${i}`, token));
  return client;
}

const refusedCount = (clients: WireClient[]) => clients.reduce((sum, client) => sum + [...client.closes.values()].filter((reason) => reason === "too-many-connections").length, 0);

describe("req-002-connection-cap: board connections have caps", () => {
  it("AC-1: a ninth board connection on one socket closes, and the eight stay open", async () => {
    const server = await startServer();
    const client = await openWire(server.port);
    wires.push(client);
    for (let i = 1; i <= 9; i += 1) client.socket.send(authFrame(`board:alpha\0s${i}`));
    await waitFor(() => client.closes.size > 0);
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect([...client.closes]).toEqual([["board:alpha\0s9", "too-many-connections"]]);
  });

  it("AC-1: a person holds at most 32 board connections across sockets, and agent tokens count against their owner", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const sockets = await Promise.all([1, 2, 3, 4].map((n) => openMany(harness!.server.port, ada, `p${n}-`, 8)));
    await waitFor(() => sockets.every((client) => client.frames >= 8));
    expect(refusedCount(sockets)).toBe(0);
    const { token } = await harness.issue(ada, "read");
    const agent = await openMany(harness.server.port, token, "a", 1);
    await waitFor(() => agent.closes.size > 0);
    expect([...agent.closes.values()]).toEqual(["too-many-connections"]);
  });

  it("AC-2: a closed connection frees its place", () => {
    const count = createConnectionCount(2);
    expect([count.open("s"), count.open("s"), count.open("s")]).toEqual([true, true, false]);
    count.close("s");
    count.close("s");
    expect(count.open("s")).toBe(true);
    expect(count.size()).toBe(1);
  });
});
