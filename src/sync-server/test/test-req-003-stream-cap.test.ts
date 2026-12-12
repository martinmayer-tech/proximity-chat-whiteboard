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

function track(stream: StreamClient): StreamClient {
  streams.push(stream);
  return stream;
}

async function openFive(): Promise<{ h: AgentHarness; token: string; open: StreamClient[] }> {
  harness = await startAgentHarness();
  const ada = await harness.issuer.token("user-ada");
  const token = (await harness.issue(ada, "read")).token;
  const open: StreamClient[] = [];
  for (let i = 0; i < 5; i++) {
    const stream = track(openStream(harness, token));
    await stream.opened;
    open.push(stream);
  }
  return { h: harness, token, open };
}

describe("req-003-stream-cap: each token holds at most five streams", () => {
  it("AC-1: five streams open and each gets the note list", async () => {
    const { open } = await openFive();
    expect(await waitFor(() => open.every((s) => s.messages.length === 1), 2000)).toBe(true);
  });

  it("AC-2: the sixth stream gets 429 too-many-streams", async () => {
    const { h, token } = await openFive();
    const sixth = track(openStream(h, token));
    await expect(sixth.opened).rejects.toThrow('429 {"error":"too-many-streams"}');
  });

  it("AC-3: a closed stream frees its slot", async () => {
    const { h, token, open } = await openFive();
    open[0]?.socket.close();
    await open[0]?.closed;
    await new Promise((resolve) => setTimeout(resolve, 50));
    const next = track(openStream(h, token));
    await next.opened;
    expect(await waitFor(() => next.messages.length === 1, 2000)).toBe(true);
  });
});
