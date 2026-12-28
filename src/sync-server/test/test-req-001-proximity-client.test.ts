import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import pino from "pino";
import { createProximityClient, type ProximityClient, type ProximityOptions } from "../src/proximity.ts";
import { logLines } from "./flaky-store.ts";
import { held, json, stall, startProximityStubs, type ProximityStubs } from "./proximity-stub.ts";

const SPACE = "board:-x";
const pass = (count: number) => ({ ticket: `pass-${count}`, expiresAt: "2026-01-01T00:01:00.000Z" });
const never = () => Promise.resolve(false);

let stubs: ProximityStubs;
let now: number;
let logs: ReturnType<typeof logLines>;
const clients: ProximityClient[] = [];

function client(options: Partial<ProximityOptions> = {}): ProximityClient {
  const made = createProximityClient({
    ...stubs.settings,
    logger: pino({}, logs.stream),
    now: () => now,
    removalRetry: { firstMs: 10, mostMs: 40 },
    ...options,
  });
  clients.push(made);
  return made;
}

beforeEach(async () => {
  stubs = await startProximityStubs();
  now = 1_000_000;
  logs = logLines();
});
afterEach(async () => {
  await Promise.all(clients.splice(0).map((made) => made.close()));
  await stubs.close();
});

const unavailable = { code: "space-unavailable" };
const reasons = () => logs.lines.map((line) => [line.step, line.reason]);

describe("req-001-proximity-client: tickets", () => {
  it("asks Keycloak for a token, then the service for a ticket", async () => {
    expect(await client().ticket(SPACE, "ada/1")).toEqual(pass(1));
    const [asked] = stubs.keycloak.calls;
    expect(asked).toMatchObject({ method: "POST", path: "/token" });
    expect(asked?.type).toContain("application/x-www-form-urlencoded");
    expect(Object.fromEntries(new URLSearchParams(asked?.body))).toEqual({
      grant_type: "client_credentials",
      client_id: "backend",
      client_secret: stubs.settings.clientSecret,
    });
    expect(stubs.service.calls).toEqual([
      { method: "POST", path: "/api/v1/spaces/board%3A-x/tickets", authorization: "Bearer access-1", type: "application/json", body: '{"userId":"ada/1"}' },
    ]);
  });

  it("holds the token until 30 seconds before its expiry", async () => {
    const proximity = client();
    await proximity.ticket(SPACE, "ada");
    now += 269_999;
    await proximity.ticket(SPACE, "ada");
    expect(stubs.keycloak.calls).toHaveLength(1);
    now += 1;
    await proximity.ticket(SPACE, "ada");
    expect(stubs.keycloak.calls).toHaveLength(2);
    expect(stubs.service.calls.at(-1)?.authorization).toBe("Bearer access-2");
  });

  it("shares one token request between calls that come together", async () => {
    const proximity = client();
    await Promise.all([1, 2, 3].map(() => proximity.ticket(SPACE, "ada")));
    expect(stubs.keycloak.calls).toHaveLength(1);
    expect(stubs.service.calls).toHaveLength(3);
  });

  it("gets a new token once when the service refuses the held one", async () => {
    const proximity = client();
    await proximity.ticket(SPACE, "ada");
    stubs.service.next.push(json(401, { error: "unauthorised" }));
    expect(await proximity.ticket(SPACE, "ada")).toEqual(pass(2));
    expect(stubs.service.calls.map((call) => call.authorization)).toEqual(["Bearer access-1", "Bearer access-1", "Bearer access-2"]);
    stubs.service.next.push(json(401), json(401));
    await expect(proximity.ticket(SPACE, "ada")).rejects.toMatchObject(unavailable);
    expect(stubs.service.calls).toHaveLength(5);
  });

  it("rests for 2 seconds after Keycloak fails", async () => {
    const proximity = client();
    stubs.keycloak.next.push(json(500));
    await expect(proximity.ticket(SPACE, "ada")).rejects.toMatchObject(unavailable);
    now += 1999;
    await expect(proximity.ticket(SPACE, "ada")).rejects.toMatchObject(unavailable);
    expect(stubs.keycloak.calls).toHaveLength(1);
    now += 1;
    expect(await proximity.ticket(SPACE, "ada")).toEqual(pass(1));
    expect(reasons()).toEqual([["token", "status-500"]]);
  });

  it.each([
    ["a refusal", json(403, { error: "backend-only" }), "status-403"],
    ["another good status", json(200, pass(1)), "status-200"],
    ["a broken answer", json(201, { ticket: 7 }), "ZodError"],
    ["a redirect", ((response) => response.writeHead(302, { Location: "/elsewhere" }).end()), "TypeError"],
  ])("is unavailable at %s of the service", async (_what, answer, reason) => {
    stubs.service.next.push(answer);
    await expect(client().ticket(SPACE, "ada")).rejects.toMatchObject(unavailable);
    expect(reasons()).toEqual([["ticket", reason]]);
    expect(stubs.service.calls).toHaveLength(1);
  });

  it("is unavailable at a broken answer or a redirect of Keycloak", async () => {
    for (const answer of [json(200, { access_token: "" }), json(302)]) {
      stubs.keycloak.next.push(answer);
      await expect(client().ticket(SPACE, "ada")).rejects.toMatchObject(unavailable);
    }
    expect(stubs.service.calls).toEqual([]);
  });

  it("passes on a cap of the service", async () => {
    stubs.service.next.push(json(429, { error: "rate-limited" }));
    await expect(client().ticket(SPACE, "ada")).rejects.toMatchObject({ code: "rate-limited" });
    expect(logs.lines).toEqual([]);
  });

  it("stops at one deadline when either server stalls", async () => {
    const proximity = client({ timeoutMs: 80 });
    stubs.service.next.push(stall);
    const started = performance.now();
    await expect(proximity.ticket(SPACE, "ada")).rejects.toMatchObject(unavailable);
    stubs.keycloak.next.push(stall);
    await expect(client({ timeoutMs: 80 }).ticket(SPACE, "ada")).rejects.toMatchObject(unavailable);
    expect(performance.now() - started).toBeLessThan(1000);
    expect(reasons()).toContainEqual(["ticket", "TimeoutError"]);
  });

  it("holds a second token request to the first deadline", async () => {
    const proximity = client({ timeoutMs: 200 });
    const late = held(json(401));
    stubs.service.next.push(late.answer);
    const started = performance.now();
    const asked = proximity.ticket(SPACE, "ada");
    asked.catch(() => undefined);
    await vi.waitFor(() => expect(stubs.service.calls).toHaveLength(1));
    stubs.keycloak.next.push(stall);
    setTimeout(late.release, 120);
    await expect(asked).rejects.toMatchObject(unavailable);
    expect(performance.now() - started).toBeLessThan(300);
  });

  it("names a service that is down, and logs no secret", async () => {
    await stubs.service.close();
    await expect(client().ticket(SPACE, "ada")).rejects.toMatchObject(unavailable);
    expect(reasons()).toEqual([["ticket", "ECONNREFUSED"]]);
    const text = JSON.stringify(logs.lines);
    for (const hidden of [stubs.settings.clientSecret, "access-1", "ada"]) expect(text).not.toContain(hidden);
  });

  it("works with its settings alone", async () => {
    expect(await createProximityClient(stubs.settings).ticket(SPACE, "ada")).toEqual(pass(1));
  });
});

describe("req-001-proximity-client: removals", () => {
  const removals = () => stubs.service.calls.filter((call) => call.method === "DELETE");

  it("asks the service to put the person out", async () => {
    client().remove(SPACE, "a/b c", never);
    await vi.waitFor(() => expect(removals().map((call) => call.path)).toEqual(["/api/v1/spaces/board%3A-x/people/a%2Fb%20c"]));
    expect(removals()[0]).toMatchObject({ authorization: "Bearer access-1", body: "" });
  });

  it("tries again through failures until one works, and then stops", async () => {
    stubs.service.next.push(json(500), (response) => response.destroy(), json(429));
    client().remove(SPACE, "ada", never);
    await vi.waitFor(() => expect(removals()).toHaveLength(4));
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(removals()).toHaveLength(4);
    expect(reasons().map(([, reason]) => reason)).toEqual(["status-500", expect.any(String), "status-429"]);
  });

  it("tries again after Keycloak was down", async () => {
    stubs.keycloak.next.push(json(503));
    client({ tokenPauseMs: 0 }).remove(SPACE, "ada", never);
    await vi.waitFor(() => expect(removals()).toHaveLength(1));
    expect(reasons()).toEqual([["token", "status-503"]]);
  });

  it("doubles its wait up to the longest one", async () => {
    const times: number[] = [];
    const note = (status: number) => (response: Parameters<ReturnType<typeof json>>[0], call: Parameters<ReturnType<typeof json>>[1]) => {
      times.push(performance.now());
      json(status)(response, call);
    };
    stubs.service.next.push(note(500), note(500), note(500), note(500), note(204));
    client({ removalRetry: { firstMs: 40, mostMs: 80 } }).remove(SPACE, "ada", never);
    await vi.waitFor(() => expect(times).toHaveLength(5), { timeout: 2000 });
    const gaps = times.slice(1).map((time, index) => time - (times[index] ?? 0));
    for (const [index, wait] of [40, 80, 80, 80].entries()) {
      expect(gaps[index]).toBeGreaterThan(wait - 5);
      expect(gaps[index]).toBeLessThan(wait + 60);
    }
  });

  it("stops when the person is a member again, but not when the check fails", async () => {
    stubs.service.next.push(json(500), json(500), json(500));
    const checks = [() => Promise.reject(new Error("database down")), () => Promise.resolve(false), () => Promise.resolve(true)];
    client().remove(SPACE, "ada", () => (checks.shift() ?? never)());
    await vi.waitFor(() => expect(checks).toEqual([]));
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(removals()).toHaveLength(3);
  });

  it("never gives up, and says once after 10 minutes that a removal is still open", async () => {
    const later = (step: number): ReturnType<typeof json> => (response, call) => {
      now += step;
      json(500)(response, call);
    };
    stubs.service.next.push(later(599_999), later(1), later(600_000), later(600_000));
    client().remove(SPACE, "ada", never);
    await vi.waitFor(() => expect(removals()).toHaveLength(5));
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(removals()).toHaveLength(5);
    const late = logs.lines.filter((line) => line.level === 50);
    expect(late).toMatchObject([{ msg: "space removal still open", space: SPACE, userId: "ada" }]);
    // Two tries came before it.
    expect(logs.lines.indexOf(late[0] ?? {})).toBe(2);
  });

  it("holds a bounded list of open removals, and tries the ones past it once", async () => {
    stubs.service.next.push(json(500), json(500), json(500));
    const proximity = client({ maxRemovals: 2, removalRetry: { firstMs: 60_000, mostMs: 60_000 } });
    for (const userId of ["a", "b"]) proximity.remove(SPACE, userId, never);
    // A repeat takes no second place.
    proximity.remove(SPACE, "b", never);
    await vi.waitFor(() => expect(removals()).toHaveLength(3));
    expect(logs.lines.filter((line) => line.level === 50)).toEqual([]);
    proximity.remove(SPACE, "c", never);
    await vi.waitFor(() => expect(removals()).toHaveLength(4));
    expect(logs.lines.filter((line) => line.level === 50)).toMatchObject([{ msg: "too many open space removals", open: 2 }]);
    await proximity.close();
    expect(removals().map((call) => call.path.split("/").at(-1)).sort()).toEqual(["a", "a", "b", "b", "b", "c"]);
  });

  it("frees the place of a removal that worked", async () => {
    const proximity = client({ maxRemovals: 1 });
    for (const [index, userId] of ["a", "b", "c"].entries()) {
      proximity.remove(SPACE, userId, never);
      await vi.waitFor(() => expect(removals()).toHaveLength(index + 1));
      await new Promise((resolve) => setTimeout(resolve, 30));
    }
    expect(logs.lines).toEqual([]);
  });

  it("makes no call for an id that the service can't hold, since it would fail for ever", async () => {
    const proximity = client();
    for (const userId of ["", ".", "..", "zoë", "a\nb", "a".repeat(129)]) proximity.remove(SPACE, userId, never);
    proximity.remove(SPACE, "a".repeat(128), never);
    await vi.waitFor(() => expect(removals()).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(removals()).toHaveLength(1);
  });

  it("starts afresh at a second removal, even while the first is on its way", async () => {
    const first = held(json(500));
    stubs.service.next.push(first.answer);
    const proximity = client();
    proximity.remove(SPACE, "ada", never);
    await vi.waitFor(() => expect(removals()).toHaveLength(1));
    proximity.remove(SPACE, "ada", never);
    await vi.waitFor(() => expect(removals()).toHaveLength(2));
    first.release();
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(removals()).toHaveLength(2);
  });

  it("keeps the removals of two people apart", async () => {
    stubs.service.next.push(json(500), json(500));
    const proximity = client();
    proximity.remove(SPACE, "ada", never);
    proximity.remove(SPACE, "bea", never);
    await vi.waitFor(() => expect(removals()).toHaveLength(4));
    expect(removals().map((call) => call.path.split("/").at(-1)).sort()).toEqual(["ada", "ada", "bea", "bea"]);
  });

  it("waits 1 second before its second try by default", async () => {
    stubs.service.next.push(json(500));
    client({ removalRetry: undefined }).remove(SPACE, "ada", never);
    await vi.waitFor(() => expect(logs.lines).toHaveLength(1));
    const started = performance.now();
    await vi.waitFor(() => expect(removals()).toHaveLength(2), { timeout: 3000 });
    expect(performance.now() - started).toBeGreaterThan(900);
  });

  it("tries an open removal once more when the server stops", async () => {
    stubs.service.next.push(json(500));
    const proximity = client({ removalRetry: { firstMs: 60_000, mostMs: 60_000 } });
    proximity.remove(SPACE, "ada", never);
    await vi.waitFor(() => expect(reasons()).toEqual([["removal", "status-500"]]));
    await proximity.close();
    expect(removals()).toHaveLength(2);
    expect(logs.lines).toHaveLength(1);
  });

  it("ends its stop when the last try fails too", async () => {
    stubs.service.next.push(json(500), json(500));
    const proximity = client({ removalRetry: { firstMs: 60_000, mostMs: 60_000 } });
    proximity.remove(SPACE, "ada", never);
    await vi.waitFor(() => expect(logs.lines).toHaveLength(1));
    await proximity.close();
    expect(removals()).toHaveLength(2);
    expect(logs.lines.at(-1)?.msg).toBe("space removal lost at stop");
  });
});
