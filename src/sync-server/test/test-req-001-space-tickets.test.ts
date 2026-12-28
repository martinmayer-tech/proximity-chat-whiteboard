import { readFileSync } from "node:fs";
import pino from "pino";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createProximityClient, type ProximityClient } from "../src/proximity.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { createFlakyStore, logLines } from "./flaky-store.ts";
import { held, json, startProximityStubs, type ProximityStubs } from "./proximity-stub.ts";

const PAGE = "http://localhost:5173";
const pass = { ticket: "pass-1", expiresAt: "2026-01-01T00:01:00.000Z" };
let stubs: ProximityStubs;
let proximity: ProximityClient;
let h: AgentHarness | undefined;

beforeEach(async () => {
  stubs = await startProximityStubs();
  proximity = createProximityClient({ ...stubs.settings, removalRetry: { firstMs: 10, mostMs: 20 } });
});
afterEach(async () => {
  await h?.close();
  h = undefined;
  await stubs.close();
});

async function start(options: Parameters<typeof startAgentHarness>[0] = {}): Promise<AgentHarness> {
  h = await startAgentHarness({ proximity, ...options });
  return h;
}

async function call(token?: string, { method = "POST", board = "alpha", origin }: { method?: string; board?: string; origin?: string } = {}) {
  const response = await fetch(`${h?.base}/api/v1/boards/${board}/space-ticket`, {
    method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(origin ? { Origin: origin } : {}) },
  });
  const text = await response.text();
  return { status: response.status, body: text === "" ? undefined : (JSON.parse(text) as unknown), headers: response.headers };
}
const refusal = (status: number, error: string) => ({ status, body: { error } });

describe("req-001-space-tickets: the route", () => {
  it("AC-1: gives a member a ticket for the space of the board", async () => {
    const { issuer, admit } = await start();
    const ada = await issuer.token("user-ada");
    await admit(ada, "-x");
    const answer = await call(ada, { board: "-x", origin: PAGE });
    expect(answer).toMatchObject({ status: 201, body: pass });
    expect(answer.body).not.toHaveProperty("extra");
    expect(answer.headers.get("cache-control")).toBe("no-store");
    expect(answer.headers.get("access-control-allow-origin")).toBe(PAGE);
    expect(stubs.service.calls).toMatchObject([{ path: "/api/v1/spaces/board%3A-x/tickets", body: '{"userId":"user-ada"}' }]);
  });

  it("AC-1: refuses a stranger, a missing token, an agent, and another origin", async () => {
    const { issuer, admit, issue, members } = await start();
    const ada = await issuer.token("user-ada");
    await admit(ada);
    const stranger = await issuer.token("user-eve");
    expect(await call(stranger)).toMatchObject(refusal(403, "not-a-member"));
    // Asking for a free board never claims it.
    expect(await call(stranger, { board: "free" })).toMatchObject(refusal(403, "not-a-member"));
    expect(await members.list("board:free")).toEqual([]);
    expect(await call()).toMatchObject(refusal(401, "unauthorised"));
    expect(await call((await issue(ada, "write")).token)).toMatchObject(refusal(401, "unauthorised"));
    expect(await call(ada, { origin: "https://evil.example" })).toMatchObject(refusal(403, "origin-not-allowed"));
    expect(await call(ada, { method: "GET" })).toMatchObject(refusal(405, "method-not-allowed"));
    expect(await call(ada, { board: "Bad_Name" })).toMatchObject(refusal(404, "not-found"));
    expect(stubs.service.calls).toEqual([]);
  });

  it("answers a preflight", async () => {
    await start();
    const answer = await call(undefined, { method: "OPTIONS", origin: PAGE });
    expect(answer.status).toBe(204);
    expect(answer.headers.get("access-control-allow-methods")).toContain("POST");
    expect(answer.headers.get("access-control-allow-headers")).toContain("authorization");
  });

  it("AC-1: gives no ticket to a person whom a removal overtook", async () => {
    const { issuer, admit, base } = await start();
    const [ada, bea] = [await issuer.token("user-ada"), await issuer.token("user-bea")];
    await admit(ada);
    await admit(bea);
    const late = held(json(201, pass));
    stubs.service.next.push(late.answer);
    const asked = call(bea);
    await vi.waitFor(() => expect(stubs.service.calls).toHaveLength(1));
    const removed = await fetch(`${base}/api/v1/boards/alpha/members/user-bea`, { method: "DELETE", headers: { Authorization: `Bearer ${ada}` } });
    expect(removed.status).toBe(204);
    late.release();
    expect(await asked).toMatchObject(refusal(403, "not-a-member"));
  });

  it("caps each person at 10 a minute", async () => {
    const { issuer, admit } = await start();
    const [ada, bea] = [await issuer.token("user-ada"), await issuer.token("user-bea")];
    await admit(ada);
    await admit(bea);
    const answers = await Promise.all(Array.from({ length: 11 }, () => call(ada)));
    expect(answers.map(({ status }) => status).sort()).toEqual([...Array<number>(10).fill(201), 429]);
    expect(await call(ada)).toMatchObject(refusal(429, "rate-limited"));
    expect((await call(bea)).status).toBe(201);
  });

  it("passes on a cap and an outage of the service", async () => {
    const { issuer, admit } = await start();
    const ada = await issuer.token("user-ada");
    await admit(ada);
    stubs.service.next.push(json(429), json(500));
    expect(await call(ada)).toMatchObject(refusal(429, "rate-limited"));
    expect(await call(ada)).toMatchObject(refusal(503, "space-unavailable"));
  });

  it("answers 503 while sign-in can't be checked, or the member list is out of reach", async () => {
    const flaky = createFlakyStore();
    const { issuer, admit } = await start({ store: flaky.store });
    const ada = await issuer.token("user-ada");
    await admit(ada);
    flaky.setFailing(true);
    expect(await call(ada)).toMatchObject(refusal(503, "auth-unavailable"));
    flaky.setFailing(false);
    stubs.service.next.push((response, seen) => {
      flaky.setFailing(true);
      json(201, pass)(response, seen);
    });
    expect(await call(ada)).toMatchObject(refusal(503, "auth-unavailable"));
  });

  it("is off without the settings, and with auth off", async () => {
    const { issuer, admit, close } = await start({ proximity: undefined });
    const ada = await issuer.token("user-ada");
    await admit(ada);
    expect(await call(ada)).toMatchObject(refusal(503, "space-tickets-off"));
    await close();
    await start({ auth: { disabled: true } });
    expect(await call()).toMatchObject(refusal(503, "space-tickets-off"));
  });

  it("hides a fault from the caller, and logs no ticket", async () => {
    const logs = logLines();
    const broken: ProximityClient = { ticket: () => Promise.reject(new Error("odd")), remove: () => undefined, close: () => Promise.resolve() };
    const { issuer, admit } = await start({ proximity: broken, logger: pino({}, logs.stream) });
    const ada = await issuer.token("user-ada");
    await admit(ada);
    expect(await call(ada)).toMatchObject(refusal(500, "internal"));
    expect(logs.lines.map((line) => line.msg)).toContain("space ticket route failed");
  });

  it("the spec lists the route", () => {
    const spec = readFileSync(new URL("../docs/openapi.yaml", import.meta.url), "utf8");
    expect(spec).toContain("/api/v1/boards/{id}/space-ticket:");
    expect(spec).not.toMatch(/turn-credentials/i);
  });
});

describe("req-001-space-tickets: changes of members", () => {
  const change = async (token: string, method: string, path: string) => {
    const response = await fetch(`${h?.base}/api/v1/boards/alpha/${path}`, { method, headers: { Authorization: `Bearer ${token}` } });
    return `${response.status} ${response.status === 204 ? "" : ((await response.json()) as { error?: string }).error}`;
  };

  it("caps the changes of one person at 30 a minute over every member and invite route", async () => {
    const { issuer, admit } = await start();
    const [ada, bea] = [await issuer.token("user-ada"), await issuer.token("user-bea")];
    await admit(ada);
    await admit(bea);
    for (let round = 0; round < 10; round += 1) {
      expect(await change(ada, "DELETE", "invites")).toBe("204 ");
      expect(await change(ada, "POST", "members")).toBe("415 unsupported-media-type");
      expect(await change(ada, "DELETE", "members/user-ada")).toBe("409 owner-stays");
    }
    for (const [method, path] of [["POST", "invites"], ["DELETE", "invites"], ["POST", "members"], ["DELETE", "members/user-bea"]] as const) {
      expect(await change(ada, method, path)).toBe("429 too-many-requests");
    }
    expect(await h?.members.role("board:alpha", "user-bea")).toBe("member");
    // Reading stays free, and another person has their own budget.
    expect(await change(ada, "GET", "members")).toMatch(/^200/);
    expect(await change(bea, "DELETE", "invites")).toBe("403 not-owner");
  });

  it("caps no other method, which no route takes", async () => {
    const { issuer, admit } = await start();
    const ada = await issuer.token("user-ada");
    await admit(ada);
    for (let count = 0; count < 31; count += 1) expect(await change(ada, "PUT", "members")).toBe("405 method-not-allowed");
    expect(await change(ada, "DELETE", "invites")).toBe("204 ");
  });
});

describe("req-001-space-tickets: a removal", () => {
  const removals = () => stubs.service.calls.filter((seen) => seen.method === "DELETE").map((seen) => seen.path);

  it("AC-2: ends the voice of the person, without waiting for the service", async () => {
    const { issuer, admit, base } = await start();
    const [ada, bea] = [await issuer.token("user-ada"), await issuer.token("user-bea")];
    await admit(ada);
    await admit(bea);
    const late = held(json(500));
    stubs.service.next.push(late.answer);
    const remove = (userId: string) => fetch(`${base}/api/v1/boards/alpha/members/${userId}`, { method: "DELETE", headers: { Authorization: `Bearer ${ada}` } });
    expect((await remove("user-bea")).status).toBe(204);
    await vi.waitFor(() => expect(removals()).toEqual(["/api/v1/spaces/board%3Aalpha/people/user-bea"]));
    late.release();
    await vi.waitFor(() => expect(removals()).toHaveLength(2));
    // The answer of an earlier removal may have got lost, so a repeated one reaches the service too.
    expect((await remove("user-bea")).status).toBe(404);
    await vi.waitFor(() => expect(removals()).toHaveLength(3));
    // The owner keeps their voice.
    expect((await remove("user-ada")).status).toBe(409);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(removals()).toHaveLength(3);
  });

  it("AC-2: stops trying once the person is a member again", async () => {
    const { issuer, admit, members } = await start();
    const [ada, bea] = [await issuer.token("user-ada"), await issuer.token("user-bea")];
    await admit(ada);
    await admit(bea);
    const late = held(json(500));
    stubs.service.next.push(late.answer);
    await fetch(`${h?.base}/api/v1/boards/alpha/members/user-bea`, { method: "DELETE", headers: { Authorization: `Bearer ${ada}` } });
    await vi.waitFor(() => expect(removals()).toHaveLength(1));
    await admit(bea);
    expect(await members.role("board:alpha", "user-bea")).toBe("member");
    late.release();
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(removals()).toHaveLength(1);
  });

  it("AC-2: tries an open removal once more when the server stops", async () => {
    proximity = createProximityClient({ ...stubs.settings, removalRetry: { firstMs: 60_000, mostMs: 60_000 } });
    const { issuer, admit, close, base } = await start();
    const [ada, bea] = [await issuer.token("user-ada"), await issuer.token("user-bea")];
    await admit(ada);
    await admit(bea);
    stubs.service.next.push(json(500));
    await fetch(`${base}/api/v1/boards/alpha/members/user-bea`, { method: "DELETE", headers: { Authorization: `Bearer ${ada}` } });
    await vi.waitFor(() => expect(removals()).toHaveLength(1));
    await close();
    h = undefined;
    expect(removals()).toHaveLength(2);
  });
});
