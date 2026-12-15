import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";

const PAGE = "http://localhost:5173";
let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

describe("req-001-token-cors: the token routes answer the board page", () => {
  it("AC-1: a preflight from an allowed origin passes, and answers carry the origin", async () => {
    harness = await startAgentHarness();
    for (const path of ["/api/v1/agent-tokens", "/api/v1/agent-tokens/00000000-0000-4000-8000-000000000000"]) {
      const preflight = await fetch(`${harness.base}${path}`, {
        method: "OPTIONS",
        headers: { Origin: PAGE, "Access-Control-Request-Method": "DELETE", "Access-Control-Request-Headers": "authorization" },
      });
      expect(preflight.status).toBe(204);
      expect(preflight.headers.get("access-control-allow-origin")).toBe(PAGE);
      expect(preflight.headers.get("access-control-allow-methods")).toBe("GET, POST, DELETE");
      expect(preflight.headers.get("access-control-allow-headers")).toBe("authorization, content-type");
      expect(preflight.headers.get("vary")).toBe("Origin");
    }
    const ada = await harness.issuer.token("user-ada");
    const list = await fetch(`${harness.base}/api/v1/agent-tokens`, { headers: { Origin: PAGE, Authorization: `Bearer ${ada}` } });
    expect(list.status).toBe(200);
    expect(list.headers.get("access-control-allow-origin")).toBe(PAGE);
    const refused = await fetch(`${harness.base}/api/v1/agent-tokens`, { headers: { Origin: PAGE } });
    expect(refused.status).toBe(401);
    expect(refused.headers.get("access-control-allow-origin")).toBe(PAGE);
  });

  it("AC-2: another origin gets 403 and no allow-origin header", async () => {
    harness = await startAgentHarness();
    const preflight = await fetch(`${harness.base}/api/v1/agent-tokens`, {
      method: "OPTIONS",
      headers: { Origin: "https://evil.example", "Access-Control-Request-Method": "GET" },
    });
    expect(preflight.status).toBe(403);
    expect(preflight.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("the spec lists both preflight operations", () => {
    const spec = readFileSync(new URL("../docs/openapi.yaml", import.meta.url), "utf8");
    expect(spec).toContain("operationId: preflightAgentTokens");
    expect(spec).toContain("operationId: preflightAgentToken");
  });
});
