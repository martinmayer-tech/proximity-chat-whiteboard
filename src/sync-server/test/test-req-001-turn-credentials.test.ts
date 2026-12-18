import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { readSettings } from "../src/settings.ts";
import { mintTurnCredential } from "../src/turn-credentials.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";

const PAGE = "http://localhost:5173";
const SECRET = "turn-secret-for-tests-only-0123456789";
const URLS = ["turn:127.0.0.1:3478?transport=udp"];
let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

const turn = { secret: SECRET, urls: URLS, ttlSeconds: 600 };

describe("req-001-turn-credentials: sync-server mints short-lived TURN credentials", () => {
  it("AC-1: the credential is the HMAC-SHA1 of an expiry username", () => {
    const minted = mintTurnCredential(turn, "user-ada", new Date("2026-12-18T00:00:00Z"));
    const expiry = Date.parse("2026-12-18T00:10:00Z") / 1000;
    expect(minted.username).toBe(`${expiry}:user-ada`);
    expect(minted.credential).toBe(createHmac("sha1", SECRET).update(minted.username).digest("base64"));
    expect(minted.expiresAt).toBe("2026-12-18T00:10:00.000Z");
  });

  it("AC-1: a signed-in person gets the servers from an allowed origin", async () => {
    harness = await startAgentHarness({ turn });
    const ada = await harness.issuer.token("user-ada");
    const answer = await fetch(`${harness.base}/api/v1/turn-credentials`, { headers: { Origin: PAGE, Authorization: `Bearer ${ada}` } });
    expect(answer.status).toBe(200);
    expect(answer.headers.get("cache-control")).toBe("no-store");
    expect(answer.headers.get("access-control-allow-origin")).toBe(PAGE);
    const body = (await answer.json()) as { iceServers: { urls: string[]; username: string; credential: string }[]; expiresAt: string };
    expect(body.iceServers).toHaveLength(1);
    const [server] = body.iceServers;
    expect(server?.urls).toEqual(URLS);
    expect(server?.username).toMatch(/^\d+:user-ada$/);
    expect(server?.credential).toBe(createHmac("sha1", SECRET).update(server?.username ?? "").digest("base64"));
    const left = Date.parse(body.expiresAt) - Date.now();
    expect(left).toBeGreaterThan(590_000);
    expect(left).toBeLessThanOrEqual(600_000);
  });

  it("AC-2: no secret gives 503, no person or an agent token gives 401, another origin gives 403", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const off = await fetch(`${harness.base}/api/v1/turn-credentials`, { headers: { Authorization: `Bearer ${ada}` } });
    expect(off.status).toBe(503);
    await harness.close();

    harness = await startAgentHarness({ turn });
    const person = await harness.issuer.token("user-ada");
    const agent = await harness.issue(person, "read");
    expect((await fetch(`${harness.base}/api/v1/turn-credentials`)).status).toBe(401);
    const agentAnswer = await fetch(`${harness.base}/api/v1/turn-credentials`, { headers: { Authorization: `Bearer ${agent.token}` } });
    expect(agentAnswer.status).toBe(401);
    const foreign = await fetch(`${harness.base}/api/v1/turn-credentials`, {
      headers: { Origin: "https://evil.example", Authorization: `Bearer ${person}` },
    });
    expect(foreign.status).toBe(403);
    const post = await fetch(`${harness.base}/api/v1/turn-credentials`, { method: "POST", headers: { Authorization: `Bearer ${person}` } });
    expect(post.status).toBe(405);
  });

  it("AC-2: the settings check the secret, URLs, and lifetime", () => {
    const settings = readSettings({ TURN_SECRET: SECRET, TURN_URLS: "turn:a.example:3478, turns:a.example:5349" });
    expect(settings.TURN_URLS).toEqual(["turn:a.example:3478", "turns:a.example:5349"]);
    expect(settings.TURN_TTL_SECONDS).toBe(3600);
    expect(readSettings({}).TURN_SECRET).toBeUndefined();
    expect(() => readSettings({ TURN_SECRET: "short" })).toThrow(/TURN_SECRET/);
    expect(() => readSettings({ TURN_URLS: "http://a.example" })).toThrow(/TURN_URLS/);
    expect(() => readSettings({ TURN_TTL_SECONDS: "30" })).toThrow(/TURN_TTL_SECONDS/);
    expect(() => readSettings({ TURN_SECRET: SECRET })).toThrow(/TURN_URLS/);
  });

  it("the spec lists the route", () => {
    const spec = readFileSync(new URL("../docs/openapi.yaml", import.meta.url), "utf8");
    expect(spec).toContain("/api/v1/turn-credentials:");
    expect(spec).toContain("operationId: getTurnCredentials");
  });
});
