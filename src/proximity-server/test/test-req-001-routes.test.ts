import { request as httpRequest } from "node:http";
import { connect } from "node:net";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { faultOf } from "../src/http.ts";
import { Refusal, type Audio } from "../src/types.ts";
import { BOARD_ORIGIN, marker, OPEN_ORIGIN, startHarness, type Harness } from "./http-harness.ts";

const position = { x: 1, y: 2 };
const agentPost = { agent: { id: "helper", name: "Helper" }, text: "hello", position };

/** Sends a raw request line, which fetch would tidy first. */
function rawStatus(port: number, target: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const socket = connect(port, "127.0.0.1", () => socket.write(`GET ${target} HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n`));
    let text = "";
    socket.on("data", (chunk: Buffer) => (text += String(chunk)));
    socket.on("error", reject);
    socket.on("close", () => resolve(Number(/^HTTP\/1\.1 (\d+)/.exec(text)?.[1])));
  });
}

describe("req-001-routes", () => {
  let h: Harness;
  let backend: string;
  let person: string;
  beforeEach(async () => {
    h = await startHarness();
    backend = await h.issuer.backend(h.board);
    person = await h.issuer.person(h.board, "ada", { name: "Ada" });
  });
  afterEach(() => h.close());

  it("reports health to anyone", async () => {
    const answer = await h.call("GET", "/healthz");
    expect(answer).toMatchObject({ status: 200, body: "ok" });
    expect(answer.headers.get("cache-control")).toBe("no-store");
    expect((await h.call("HEAD", "/healthz?x=1")).status).toBe(200);
    expect(await rawStatus(h.server.port, "http://service.test/healthz?probe")).toBe(200);
    expect(await rawStatus(h.server.port, "http://service.test")).toBe(404);
    // An encoded `..` stays a space name, so the route still asks for a token.
    expect(await rawStatus(h.server.port, "/api/v1/spaces/%2e%2e/people")).toBe(401);
    expect((await h.call("POST", "/healthz")).status).toBe(405);
  });

  it("tells a caller who they are", async () => {
    const answer = await h.call("GET", "/api/v1/me", { token: person });
    expect(answer).toMatchObject({ status: 200, body: { userId: "ada", name: "Ada", app: "board", role: "person" } });
    expect(answer.headers.get("cache-control")).toBe("no-store");
    expect((await h.call("GET", "/api/v1/me", { token: backend })).body).toMatchObject({ app: "board", role: "backend" });
  });

  it("refuses a missing or foreign token, an unlisted app, and an outage of the keys", async () => {
    const audience = await h.issuer.person(h.board, "ada", { audience: "account" });
    for (const path of ["/api/v1/me", "/api/v1/spaces/s1/people"]) {
      for (const token of [undefined, audience]) {
        expect(await h.call("GET", path, { token })).toMatchObject({ status: 401, body: { error: "unauthorised" } });
      }
      const stranger = await h.issuer.token("stranger", "ada");
      expect(await h.call("GET", path, { token: stranger })).toMatchObject({ status: 403, body: { error: "unknown-app" } });
    }
    expect((await h.call("GET", "/api/v1/me", { headers: { Authorization: `Basic ${person}` } })).status).toBe(401);
    for (const header of [`Bearer ${person} x`, `x Bearer ${person}`]) {
      expect((await h.call("GET", "/api/v1/me", { headers: { Authorization: header } })).status).toBe(401);
    }
    expect((await h.call("GET", "/api/v1/me", { headers: { Authorization: `bearer ${person}` } })).status).toBe(200);
  });

  it("answers 503 while the key server is down", async () => {
    h.issuer.setDown(true);
    expect(await h.call("GET", "/api/v1/me", { token: person })).toMatchObject({ status: 503, body: { error: "auth-unavailable" } });
  });

  it("lets only a page of the token's own app read who they are", async () => {
    const own = await h.call("GET", "/api/v1/me", { token: person, headers: { Origin: BOARD_ORIGIN } });
    expect(own.status).toBe(200);
    expect(own.headers.get("access-control-allow-origin")).toBe(BOARD_ORIGIN);
    expect(own.headers.get("vary")).toBe("Origin");
    const other = await h.call("GET", "/api/v1/me", { token: person, headers: { Origin: OPEN_ORIGIN } });
    expect(other).toMatchObject({ status: 403, body: { error: "origin-not-allowed" } });
    const evil = await h.call("GET", "/api/v1/me", { token: person, headers: { Origin: "http://evil.test" } });
    expect(evil).toMatchObject({ status: 403, body: { error: "origin-not-allowed" } });
    expect(evil.headers.get("access-control-allow-origin")).toBeNull();
    const bad = await h.call("GET", "/api/v1/me", { headers: { Origin: BOARD_ORIGIN } });
    expect(bad.status).toBe(401);
    expect(bad.headers.get("access-control-allow-origin")).toBe(BOARD_ORIGIN);
  });

  it("answers a preflight for the page route alone", async () => {
    const answer = await h.call("OPTIONS", "/api/v1/me", { headers: { Origin: BOARD_ORIGIN } });
    expect(answer.status).toBe(204);
    expect(answer.headers.get("access-control-allow-origin")).toBe(BOARD_ORIGIN);
    expect(answer.headers.get("access-control-allow-methods")).toBe("GET");
    expect(answer.headers.get("access-control-allow-headers")).toBe("authorization");
    expect(answer.headers.get("access-control-max-age")).toBe("600");
    expect((await h.call("OPTIONS", "/api/v1/me", { headers: { Origin: "http://evil.test" } })).status).toBe(403);
    expect((await h.call("OPTIONS", "/api/v1/me")).status).toBe(405);
    const spaces = await h.call("OPTIONS", "/api/v1/spaces/s1/people", { headers: { Origin: BOARD_ORIGIN } });
    expect(spaces.status).toBe(405);
    expect(spaces.headers.get("access-control-allow-origin")).toBeNull();
    const people = await h.call("GET", "/api/v1/spaces/s1/people", { token: backend, headers: { Origin: "http://evil.test" } });
    expect(people.status).toBe(200);
    expect(people.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("answers 404 for an unknown path, and 405 with the methods of a known one", async () => {
    for (const path of ["/", "/api/v1", "/api/v1/me/", "/api/v1/spaces/s1", "/api/v1/spaces/s1/live", "/api/v1/spaces/s1/people/a/b", "/api/v2/me", "/x/healthz", "/api/v1/spaces/s1/tickets/x", "/api/v1/livekit/webhook"]) {
      expect(await h.call("GET", path, { token: backend }), path).toMatchObject({ status: 404, body: { error: "not-found" } });
    }
    for (const [method, path, allow] of [
      ["DELETE", "/healthz", "GET, HEAD"],
      ["POST", "/api/v1/me", "GET"],
      ["GET", "/api/v1/spaces/s1/tickets", "POST"],
      ["GET", "/api/v1/spaces/s1/people/ada", "DELETE"],
      ["POST", "/api/v1/spaces/s1/people", "GET"],
      ["DELETE", "/api/v1/spaces/s1/messages", "GET, POST"],
    ] as const) {
      const answer = await h.call(method, path);
      expect(answer, path).toMatchObject({ status: 405, body: { error: "method-not-allowed" } });
      expect(answer.headers.get("allow")).toBe(allow);
    }
  });

  it("keeps the backend routes from a person", async () => {
    for (const [method, path, body] of [
      ["POST", "/api/v1/spaces/s1/tickets", { userId: "ada" }],
      ["DELETE", "/api/v1/spaces/s1/people/ada", undefined],
      ["GET", "/api/v1/spaces/s1/people", undefined],
      ["GET", "/api/v1/spaces/s1/messages", undefined],
      ["POST", "/api/v1/spaces/s1/messages", agentPost],
    ] as const) {
      expect(await h.call(method, path, { token: person, body }), path).toMatchObject({ status: 403, body: { error: "backend-only" } });
    }
    expect(h.spaces.calls).toEqual([]);
  });

  it("lists the people of the caller's own app", async () => {
    h.spaces.everyone = [{ peerId: "p1", userId: "ada", name: "Ada", position, voice: "off" }];
    expect(await h.call("GET", "/api/v1/spaces/s1/people", { token: backend })).toMatchObject({ status: 200, body: { people: h.spaces.everyone } });
    await h.call("GET", "/api/v1/spaces/room%3A1/people", { token: await h.issuer.backend(h.lobby) });
    expect(h.spaces.calls).toEqual([["people", "board", "s1"], ["people", "lobby", "room:1"]]);
  });

  it("refuses a bad space name", async () => {
    for (const space of ["-s", "a%20b", "%zz", "a".repeat(129), "a%2Fb", ""]) {
      expect(await h.call("GET", `/api/v1/spaces/${space}/people`, { token: backend }), space).toMatchObject({ status: 400, body: { error: "invalid-request" } });
    }
    expect(h.spaces.calls).toEqual([]);
    expect((await h.call("GET", `/api/v1/spaces/${"a".repeat(128)}/people`, { token: backend })).status).toBe(200);
  });

  it("lists messages with a start and a limit", async () => {
    h.spaces.history = [{ id: "m1", at: "2026-01-01T00:00:00.000Z", from: { kind: "person", id: "ada", name: "Ada" }, text: "hi", position }];
    const path = "/api/v1/spaces/s1/messages";
    expect(await h.call("GET", path, { token: backend })).toMatchObject({ status: 200, body: { messages: h.spaces.history } });
    await h.call("GET", `${path}?after=m1&limit=200`, { token: backend });
    expect(h.spaces.calls).toEqual([["messages", "board", "s1", { limit: 50 }], ["messages", "board", "s1", { after: "m1", limit: 200 }]]);
    for (const query of ["limit=0", "limit=201", "limit=x", "limit=", "limit=1.5", "limit=1&limit=2", "after=", `after=${"a".repeat(129)}`, "after=a%0ab", "after=a&after=b"]) {
      expect((await h.call("GET", `${path}?${query}`, { token: backend })).status, query).toBe(400);
    }
    expect((await h.call("GET", `${path}?limit=1`, { token: backend })).status).toBe(200);
  });

  it("posts a message of an agent", async () => {
    const path = "/api/v1/spaces/s1/messages";
    const answer = await h.call("POST", path, { token: backend, body: { ...agentPost, agent: { id: "helper", name: " He\u202elper" } } });
    expect(answer).toMatchObject({ status: 201, body: { id: "m1", from: { kind: "agent", id: "helper", name: "Helper" }, text: "hello", position } });
    expect(h.spaces.calls).toEqual([["post", "board", "s1", { kind: "agent", id: "helper", name: "Helper" }, "hello", position]]);
  });

  it("refuses a bad message", async () => {
    const path = "/api/v1/spaces/s1/messages";
    for (const body of [
      {},
      [],
      "null",
      "{",
      { ...agentPost, extra: 1 },
      { ...agentPost, text: 7 },
      { ...agentPost, position: undefined },
      { ...agentPost, position: { x: 1, y: "2" } },
      { ...agentPost, position: { x: 1, y: 1e10 } },
      { ...agentPost, agent: { id: "", name: "x" } },
      { ...agentPost, agent: { id: "zoë", name: "x" } },
      { ...agentPost, agent: { id: "x", name: "\u202e" } },
      { ...agentPost, agent: { id: "x", name: "x", kind: "person" } },
    ]) {
      expect(await h.call("POST", path, { token: backend, body }), JSON.stringify(body)).toMatchObject({ status: 400, body: { error: "invalid-request" } });
    }
    expect(h.spaces.calls).toEqual([]);
  });

  it("passes on a refusal of the spaces", async () => {
    h.spaces.failure = new Refusal(429, "rate-limited");
    const answer = await h.call("POST", "/api/v1/spaces/s1/messages", { token: backend, body: agentPost });
    expect(answer).toMatchObject({ status: 429, body: { error: "rate-limited" } });
  });

  it("hides a fault from the caller, and logs no detail of it", async () => {
    const detail = marker();
    h.spaces.failure = new TypeError(detail);
    const answer = await h.call("GET", "/api/v1/spaces/s1/people", { token: backend });
    expect(answer).toMatchObject({ status: 500, body: { error: "internal-error" } });
    const logs = h.logs.join("");
    expect(logs).toContain("TypeError");
    expect(logs).toContain("test-req-001-routes.test.ts");
    expect(logs).not.toContain(detail);
    expect(logs).not.toContain(backend);
  });

  it("refuses another media type and a body past 16 KiB", async () => {
    const path = "/api/v1/spaces/s1/tickets";
    const plain = await h.call("POST", path, { token: backend, body: "{}", headers: { "Content-Type": "text/plain" } });
    expect(plain).toMatchObject({ status: 415, body: { error: "unsupported-media-type" } });
    const none = await fetch(`http://127.0.0.1:${h.server.port}${path}`, { method: "POST", headers: { Authorization: `Bearer ${backend}` } });
    expect(none.status).toBe(415);
    const fill = (size: number) => `{"userId":"ada"${" ".repeat(size - 16)}}`;
    expect((await h.call("POST", path, { token: backend, body: fill(16 * 1024), headers: { "Content-Type": "application/json; charset=utf-8" } })).status).toBe(201);
    expect(await h.call("POST", path, { token: backend, body: fill(16 * 1024 + 1) })).toMatchObject({ status: 413, body: { error: "body-too-large" } });
  });

  it("cuts off a body past 1 MiB", async () => {
    const outcome = await new Promise<string>((resolve) => {
      const request = httpRequest({ port: h.server.port, host: "127.0.0.1", method: "POST", path: "/api/v1/spaces/s1/tickets", headers: { Authorization: `Bearer ${backend}`, "Content-Type": "application/json" } });
      request.on("response", (response) => resolve(String(response.statusCode)));
      request.on("error", () => resolve("reset"));
      const more = () => {
        while (!request.destroyed && request.write(Buffer.alloc(64 * 1024, 32)));
      };
      request.on("drain", more);
      more();
    });
    expect(outcome).toBe("reset");
    expect((await h.call("GET", "/healthz")).status).toBe(200);
  });

  it("survives a client that leaves in the middle of a body", async () => {
    await new Promise<void>((resolve) => {
      const socket = connect(h.server.port, "127.0.0.1", () => {
        socket.write(`POST /api/v1/spaces/s1/tickets HTTP/1.1\r\nHost: x\r\nAuthorization: Bearer ${backend}\r\nContent-Type: application/json\r\nContent-Length: 50\r\n\r\n{`);
        setTimeout(() => socket.destroy(), 50);
      });
      socket.on("close", () => resolve());
    });
    expect((await h.call("GET", "/healthz")).status).toBe(200);
    expect(h.logs.join("")).not.toContain("request failed");
  });
});

describe("req-001-fault-log", () => {
  it("names the kind of a thrown value that is no error, and not the value", () => {
    expect(faultOf("detail")).toEqual({ kind: "string", frames: [] });
  });
});

describe("req-001-rate-cap", () => {
  it("caps the backend routes per app and minute", async () => {
    let now = 1_000;
    const h = await startHarness({ backendPerMinute: 2, now: () => now });
    try {
      const board = await h.issuer.backend(h.board);
      const lobby = await h.issuer.backend(h.lobby);
      const people = async (token: string) => (await h.call("GET", "/api/v1/spaces/s1/people", { token })).status;
      expect([await people(board), await people(board), await people(board), await people(lobby)]).toEqual([200, 200, 429, 200]);
      expect((await h.call("GET", "/api/v1/me", { token: board })).status).toBe(200);
      const remove = async (token: string) => (await h.call("DELETE", "/api/v1/spaces/s1/people/ada", { token })).status;
      // Removals have a budget of their own, so other calls never hold one back.
      expect([await remove(board), await remove(board), await remove(board)]).toEqual([204, 204, 429]);
      // Tickets have their own budget too, twice as large, since every join of a page takes one.
      const ticket = async (userId: string) => (await h.call("POST", "/api/v1/spaces/s1/tickets", { token: board, body: { userId } })).status;
      expect([await ticket("a"), await ticket("b"), await ticket("c"), await ticket("d"), await ticket("e")]).toEqual([201, 201, 201, 201, 429]);
      now += 59_999;
      expect(await people(board)).toBe(429);
      now += 1;
      expect(await people(board)).toBe(200);
    } finally {
      await h.close();
    }
  });
});

describe("req-001-webhook", () => {
  const path = "/api/v1/livekit/webhook";
  /** Stands in for the audio part. */
  function fakeAudio() {
    const seen = { bodies: [] as [string, string | undefined][], removed: [] as string[][] };
    const state: { result: Awaited<ReturnType<Audio["joined"]>>; failure?: Error; removeFailure?: Error } = { result: undefined };
    const audio: Audio = {
      url: "ws://voice.test",
      token: () => Promise.reject(new Error("unused")),
      remove: () => Promise.reject(new Error("unused")),
      joined: (raw, authorization) => {
        seen.bodies.push([raw, authorization]);
        return state.failure ? Promise.reject(state.failure) : Promise.resolve(state.result);
      },
      removeById: (...ids) => {
        seen.removed.push(ids);
        return state.removeFailure ? Promise.reject(state.removeFailure) : Promise.resolve();
      },
    };
    return { audio, seen, state };
  }
  const fake = fakeAudio();
  let h: Harness;
  const hook = (body = '{ "event" : "x" }') => h.call("POST", path, { body, headers: { Authorization: "signed", "Content-Type": "application/webhook+json" } });
  beforeEach(async () => {
    fake.seen.bodies.length = 0;
    fake.seen.removed.length = 0;
    fake.state.result = undefined;
    delete fake.state.failure;
    delete fake.state.removeFailure;
    h = await startHarness({ audio: fake.audio });
  });
  afterEach(() => h.close());

  it("hands over the raw body, and removes nobody when nobody joined", async () => {
    expect((await hook()).status).toBe(200);
    expect(fake.seen).toEqual({ bodies: [['{ "event" : "x" }', "signed"]], removed: [] });
    expect((await h.call("GET", path)).headers.get("allow")).toBe("POST");
  });

  it("removes a newcomer who has no voice in the space", async () => {
    fake.state.result = { appId: "board", space: "s1", peerId: "p1" };
    expect((await hook()).status).toBe(200);
    expect(fake.seen.removed).toEqual([["board", "s1", "p1"]]);
    h.spaces.voices.add("board/s1/p1");
    expect((await hook()).status).toBe(200);
    expect(fake.seen.removed).toHaveLength(1);
  });

  it("answers 401 for a bad signature, and 500 so that LiveKit tries again", async () => {
    fake.state.failure = new Refusal(401, "unauthorised");
    expect(await hook()).toMatchObject({ status: 401, body: { error: "unauthorised" } });
    delete fake.state.failure;
    fake.state.result = { appId: "board", space: "s1", peerId: "p1" };
    fake.state.removeFailure = new Error("down");
    expect((await hook()).status).toBe(500);
  });

  it("takes a body of 64 KiB and no more", async () => {
    expect((await hook("x".repeat(64 * 1024))).status).toBe(200);
    expect(await hook("x".repeat(64 * 1024 + 1))).toMatchObject({ status: 413, body: { error: "body-too-large" } });
    expect(fake.seen.bodies).toHaveLength(1);
  });
});
