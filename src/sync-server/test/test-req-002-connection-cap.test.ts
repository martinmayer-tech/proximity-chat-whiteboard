import pino from "pino";
import { afterEach, describe, expect, it } from "vitest";
import { createConnectionCount } from "../src/limits.ts";
import { createSyncServer } from "../src/server.ts";
import { authFrame, openWire, waitFor, type WireClient } from "./sync-wire.ts";

type SyncServer = ReturnType<typeof createSyncServer>;
const servers: SyncServer[] = [];
const wires: WireClient[] = [];

async function startServer(): Promise<SyncServer> {
  const server = createSyncServer({ port: 0, logger: pino({ level: "silent" }), auth: { disabled: true } });
  servers.push(server);
  await server.listen();
  return server;
}

afterEach(async () => {
  for (const client of wires.splice(0)) client.socket.terminate();
  for (const server of servers.splice(0)) await server.destroy();
});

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

  it("AC-2: a closed connection frees its place", () => {
    const count = createConnectionCount(2);
    expect([count.open("s"), count.open("s"), count.open("s")]).toEqual([true, true, false]);
    count.close("s");
    count.close("s");
    expect(count.open("s")).toBe(true);
    expect(count.size()).toBe(1);
  });
});
