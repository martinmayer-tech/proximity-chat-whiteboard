import { Agent, request } from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

/** Stays under the 20 requests a second cap per agent token. */
const pause = () => new Promise((resolve) => setTimeout(resolve, 60));

async function post(url: string, token: string, body: string): Promise<string> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body,
      // A reset can leave a request waiting, so each one gets a deadline.
      signal: AbortSignal.timeout(2000),
    });
    return `${response.status} ${await response.text()}`;
  } catch (err) {
    const error = err as { name?: string; cause?: { code?: string } };
    return `error ${error.cause?.code ?? error.name ?? "unknown"}`;
  }
}

function postOn(agent: Agent, url: string, token: string, body: string): Promise<{ status: number; reused: boolean }> {
  return new Promise((resolve, reject) => {
    const req = request(
      url,
      { agent, method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } },
      (res) => {
        res.resume();
        res.on("end", () => resolve({ status: res.statusCode ?? 0, reused: req.reusedSocket }));
      },
    );
    req.on("error", reject);
    req.end(body);
  });
}

describe("req-001-oversized-body: an oversized body always gets 413", () => {
  it("AC-1: 20 bodies of 20 KB and 20 of 1,000,000 bytes each get 413", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const { token } = await harness.issue(ada, "write");
    const url = `${harness.base}/api/v1/boards/alpha/notes`;
    const answers: string[] = [];
    for (const size of [20_000, 1_000_000]) {
      for (let i = 0; i < 20; i++) {
        answers.push(await post(url, token, JSON.stringify({ x: 0, y: 0, text: "a".repeat(size) })));
        await pause();
      }
    }
    expect(answers.filter((answer) => answer !== '413 {"error":"body-too-large"}')).toEqual([]);
  }, 60_000);

  it("AC-2: the connection stays usable after a 413", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const { token } = await harness.issue(ada, "write");
    const url = `${harness.base}/api/v1/boards/alpha/notes`;
    const agent = new Agent({ keepAlive: true, maxSockets: 1 });
    try {
      const refused = await postOn(agent, url, token, JSON.stringify({ x: 0, y: 0, text: "a".repeat(20_000) }));
      expect(refused.status).toBe(413);
      await pause();
      const added = await postOn(agent, url, token, JSON.stringify({ x: 0, y: 0, text: "fits" }));
      expect(added).toEqual({ status: 201, reused: true });
    } finally {
      agent.destroy();
    }
  });
});
