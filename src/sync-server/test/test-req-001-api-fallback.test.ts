import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

describe("req-001-api-fallback: every API path answers JSON", () => {
  it("AC-1: unknown API paths get 404 not-found as JSON", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const { token } = await harness.issue(ada, "write");
    const headers = { Authorization: `Bearer ${token}` };
    const calls: Array<[string, string]> = [
      ["GET", "/api/v1/nothing"],
      ["GET", "/api/v1/boards/alpha/notes/"],
      ["GET", "/api/v1/boards/Alpha/notes"],
      ["POST", "/api/v2/x"],
    ];
    for (const [method, path] of calls) {
      const response = await fetch(`${harness.base}${path}`, { method, headers });
      expect(response.status, path).toBe(404);
      expect(response.headers.get("content-type"), path).toBe("application/json");
      expect(response.headers.get("cache-control"), path).toBe("no-store");
      expect(await response.json(), path).toEqual({ error: "not-found" });
    }
  });

  it("AC-2: /healthz answers GET and HEAD, and 405 to other methods", async () => {
    harness = await startAgentHarness();
    const get = await fetch(`${harness.base}/healthz`);
    expect([get.status, await get.text()]).toEqual([200, "ok"]);
    const head = await fetch(`${harness.base}/healthz`, { method: "HEAD" });
    expect([head.status, await head.text()]).toEqual([200, ""]);
    const post = await fetch(`${harness.base}/healthz`, { method: "POST" });
    expect(post.status).toBe(405);
    expect(await post.json()).toEqual({ error: "method-not-allowed" });
  });

  it("AC-3: a known route with a query string still answers", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    await harness.join("alpha", ada);
    const { token } = await harness.issue(ada, "write");
    const response = await fetch(`${harness.base}/api/v1/boards/alpha/notes?view=all`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ notes: [] });
  });
});
