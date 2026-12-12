import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, waitFor, type AgentHarness } from "./agent-harness.ts";
import { openStream, type StreamClient } from "./stream-client.ts";

let harness: AgentHarness | undefined;
const streams: StreamClient[] = [];

afterEach(async () => {
  for (const stream of streams.splice(0)) stream.socket.terminate();
  await harness?.close();
  harness = undefined;
});

async function openedStream(): Promise<StreamClient> {
  harness = await startAgentHarness();
  const ada = await harness.issuer.token("user-ada");
  const stream = openStream(harness, (await harness.issue(ada, "read")).token);
  streams.push(stream);
  await stream.opened;
  expect(await waitFor(() => stream.messages.length === 1, 2000)).toBe(true);
  return stream;
}

describe("req-002-stream-frames: the event stream takes no messages", () => {
  it("AC-1: a small text frame closes the stream with 1008", async () => {
    const stream = await openedStream();
    stream.socket.send("hi");
    expect(await stream.closed).toEqual({ code: 1008, reason: "no-messages" });
  });

  it("AC-2: a binary frame closes the stream with 1008", async () => {
    const stream = await openedStream();
    stream.socket.send(Buffer.alloc(10));
    expect((await stream.closed).code).toBe(1008);
  });

  it("AC-3: a ping gets a pong and keeps the stream", async () => {
    const stream = await openedStream();
    const pong = new Promise<void>((resolve) => stream.socket.once("pong", () => resolve()));
    stream.socket.ping();
    await pong;
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(stream.socket.readyState).toBe(stream.socket.OPEN);
  });
});
