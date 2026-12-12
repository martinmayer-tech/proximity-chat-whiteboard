import { createNote } from "board-model";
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

async function opened(h: AgentHarness, token: string): Promise<StreamClient> {
  const stream = openStream(h, token);
  streams.push(stream);
  await stream.opened;
  expect(await waitFor(() => stream.messages.length === 1, 2000)).toBe(true);
  return stream;
}

async function readToken(h: AgentHarness): Promise<string> {
  const ada = await h.issuer.token("user-ada");
  return (await h.issue(ada, "read")).token;
}

describe("req-001-stream-errors: a bad frame closes only its own stream", () => {
  it("AC-1: an oversized frame closes the stream with 1009", async () => {
    harness = await startAgentHarness();
    const stream = await opened(harness, await readToken(harness));
    stream.socket.send("x".repeat(2000));
    expect((await stream.closed).code).toBe(1009);
  });

  it("AC-2: the server keeps serving after the oversized frame", async () => {
    harness = await startAgentHarness();
    const token = await readToken(harness);
    const stream = await opened(harness, token);
    stream.socket.send("x".repeat(2000));
    await stream.closed;
    await new Promise((resolve) => setTimeout(resolve, 100));
    const health = await fetch(`${harness.base}/healthz`);
    expect(health.status).toBe(200);
    const notes = await fetch(`${harness.base}/api/v1/boards/alpha/notes`, { headers: { Authorization: `Bearer ${token}` } });
    expect(notes.status).toBe(200);
  });

  it("AC-3: other streams on the board stay open", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const person = await harness.join("alpha", ada);
    const token = (await harness.issue(ada, "read")).token;
    const bad = await opened(harness, token);
    const good = await opened(harness, token);
    bad.socket.send("x".repeat(2000));
    await bad.closed;
    createNote(person, { x: 0, y: 0, text: "after" });
    expect(await waitFor(() => good.messages.some((m) => m.notes.some((n) => n.text === "after")), 2000)).toBe(true);
  });
});
