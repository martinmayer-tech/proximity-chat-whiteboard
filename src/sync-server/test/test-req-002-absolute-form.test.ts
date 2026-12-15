import { request } from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

/** Sends a GET with an absolute-form request line, as a proxy does. */
function absoluteGet(port: number, path: string): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const sent = request({ host: "127.0.0.1", port, method: "GET", path: `http://127.0.0.1:${port}${path}` }, (response) => {
      let body = "";
      response.on("data", (chunk: Buffer) => (body += String(chunk)));
      response.on("end", () => resolve({ status: response.statusCode ?? 0, body }));
    });
    sent.on("error", reject);
    sent.end();
  });
}

describe("req-002-absolute-form: absolute-form requests route by path", () => {
  it("AC-1: an absolute-form note list routes", async () => {
    harness = await startAgentHarness();
    const answer = await absoluteGet(harness.server.port, "/api/v1/boards/alpha/notes");
    expect(answer.status).toBe(401);
    expect(JSON.parse(answer.body)).toEqual({ error: "unauthorised" });
  });

  it("AC-2: an absolute-form health check routes", async () => {
    harness = await startAgentHarness();
    const answer = await absoluteGet(harness.server.port, "/healthz");
    expect(answer).toEqual({ status: 200, body: "ok" });
  });
});
