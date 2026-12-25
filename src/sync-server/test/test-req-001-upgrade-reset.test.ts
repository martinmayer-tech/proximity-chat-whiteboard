import net from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { upgradeAnswer } from "./upgrade-client.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

/** Sends a WebSocket upgrade request, then resets the TCP connection before the answer arrives. */
function upgradeThenReset(port: number, path: string): Promise<void> {
  return new Promise((resolve) => {
    const socket = net.connect(port, "127.0.0.1", () => {
      socket.write(
        `GET ${path} HTTP/1.1\r\nHost: 127.0.0.1\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n` +
          `Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n`,
      );
      socket.resetAndDestroy();
    });
    socket.on("error", () => undefined);
    socket.on("close", () => resolve());
  });
}

describe("req-001-upgrade-reset: a reset during a refused upgrade leaves the server up", () => {
  it.each(["/api/x", "/api/v1/boards/alpha/events"])("AC-1: %s", async (path) => {
    harness = await startAgentHarness();
    for (let i = 0; i < 20; i += 1) await upgradeThenReset(harness.server.port, path);
    await new Promise((resolve) => setTimeout(resolve, 100));
    const answer = await upgradeAnswer(harness.server.port, "/api/v1/boards/alpha/notes");
    expect(answer.status).toBe(404);
  });
});
