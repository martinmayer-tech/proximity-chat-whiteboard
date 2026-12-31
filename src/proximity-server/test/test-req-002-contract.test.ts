import { readdirSync, readFileSync } from "node:fs";
import { Ajv2020, type ValidateFunction } from "ajv/dist/2020.js";
import { CLOSE_CODES, CONTRACT_VERSION, type ServerFrame } from "proximity-model";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { z } from "zod";
import { readContract } from "../scripts/contract-check.ts";
import { compareContracts } from "../scripts/contract-diff.ts";
import { parseApps } from "../src/apps.ts";
import { clientFrame, MAX_FRAME_BYTES } from "../src/frames.ts";
import { MAX_CONNECTIONS, MAX_SPACES } from "../src/limits.ts";
import { createTickets } from "../src/tickets.ts";
import { APPS_JSON, startHarness, type Harness } from "./http-harness.ts";
import { fakeAudio, makeApp, startLive, until } from "./live-harness.ts";

type Tree = Record<string, unknown>;
const contract = readContract((path) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8"));
const openapi = contract.openapi as Tree & { paths: Record<string, Tree>; components: { responses: Record<string, Tree> } };
const frames = contract.frames as { fromPage: Record<string, Tree>; fromService: Record<string, Tree>; closeCodes: Record<string, string[]>; schemas: Tree };
const limits = contract.limits as Record<"defaults" | "fixed", Record<string, number>>;

/** Refuses each field that the contract doesn't name, so a new one can't slip out of the service unseen. */
function strict(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(strict);
  if (typeof value !== "object" || value === null) return value;
  const copy = Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, strict(entry)]));
  return "properties" in copy && copy.type === "object" ? { ...copy, additionalProperties: false } : copy;
}

const ajv = new Ajv2020({ strict: false, allErrors: true, validateFormats: false });
ajv.addKeyword({ keyword: "x-extensible-enum", validate: (choices: string[], value: string) => choices.includes(value) });
const point = (path: string[]) => path.map((part) => encodeURIComponent(part.replaceAll("~", "~0").replaceAll("/", "~1"))).join("/");
ajv.addSchema({ $id: "http://contract/openapi", ...(strict(openapi) as Tree) });
ajv.addSchema({ $id: "http://contract/frames", ...(strict(frames) as Tree) });
const schemaAt = (file: "openapi" | "frames", ...path: string[]): ValidateFunction => ajv.compile({ $ref: `http://contract/${file}#/${point(path)}` });

function expectValid(validate: ValidateFunction, value: unknown, what: string): void {
  validate(value);
  expect(validate.errors ?? [], `${what}: ${JSON.stringify(value)}`).toEqual([]);
}

// Stryker rewrites the source, so the tests that read it skip under mutation runs (ADR-0082). A slow one skips too.
const mutated = process.env.STRYKER_MUTATOR_WORKER !== undefined;
const source = readdirSync(new URL("../src/", import.meta.url)).map((name) => readFileSync(new URL(`../src/${name}`, import.meta.url), "utf8")).join("\n");
const found = (pattern: RegExp) => [...new Set([...source.matchAll(pattern)].map((match) => match[1]!))].sort();

describe("0000128 req-002: the version", () => {
  it("is the same in the contract and in the code", () => {
    expect(contract.version).toBe(CONTRACT_VERSION);
  });
});

describe("0000128 req-002: the routes follow the contract", () => {
  let h: Harness;
  let backend: string;
  let person: string;
  beforeEach(async () => {
    h = await startHarness();
    backend = await h.issuer.backend(h.board);
    person = await h.issuer.person(h.board, "ada");
    const ada = { userId: "ada", name: "Ada" };
    h.spaces.everyone = [
      { peerId: "p1", ...ada, position: { x: 1, y: 2 }, voice: "live" },
      { peerId: "p2", ...ada, position: null, voice: "off" },
    ];
    h.spaces.history = [{ id: "m1", at: "2026-12-30T10:00:00.000Z", from: { kind: "person", id: "ada", name: "Ada" }, text: "hi", position: { x: 1, y: 2 } }];
  });
  afterEach(() => h.close());

  const agentPost = { agent: { id: "helper", name: "Helper" }, text: "hello", position: { x: 1, y: 2 } };
  /** One good call of each route that an app may call. */
  const calls = [
    { method: "GET", route: "/healthz", status: 200 },
    { method: "GET", route: "/api/v1/me", status: 200 },
    { method: "POST", route: "/api/v1/spaces/{space}/tickets", status: 201, body: { userId: "ada" } },
    { method: "GET", route: "/api/v1/spaces/{space}/people", status: 200 },
    { method: "DELETE", route: "/api/v1/spaces/{space}/people/{userId}", status: 204 },
    { method: "GET", route: "/api/v1/spaces/{space}/messages", status: 200 },
    { method: "POST", route: "/api/v1/spaces/{space}/messages", status: 201, body: agentPost },
  ];
  const address = (route: string) => route.replace("{space}", "canvas:c1").replace("{userId}", "ada");

  it("covers every route but the preflight and the internal ones", () => {
    const listed = Object.entries(openapi.paths)
      .filter(([, item]) => !item["x-internal"])
      .flatMap(([path, item]) => ["get", "post", "delete", "put", "patch"].filter((method) => method in item).map((method) => `${method.toUpperCase()} ${path}`));
    expect(calls.map(({ method, route }) => `${method} ${route}`).sort()).toEqual(listed.sort());
  });

  it.each(calls)("$method $route answers $status as the contract says", async ({ method, route, status, body }) => {
    const answer = await h.call(method, address(route), { token: backend, body });
    expect(answer.status).toBe(status);
    const responses = (openapi.paths[route]![method.toLowerCase()] as Tree).responses as Record<string, Tree>;
    const type = Object.keys((responses[String(status)]!.content as Tree | undefined) ?? {})[0];
    if (type === undefined) return expect(answer.body).toBe("");
    expectValid(schemaAt("openapi", "paths", route, method.toLowerCase(), "responses", String(status), "content", type, "schema"), answer.body, route);
  });

  it("sends each error in the form and with a status that the contract names", async () => {
    const isError = schemaAt("openapi", "components", "responses", "Error", "content", "application/json", "schema");
    const people = "/api/v1/spaces/{space}/people";
    const tickets = "/api/v1/spaces/{space}/tickets";
    const bad = [
      { method: "GET", route: people, status: 401 },
      { method: "GET", route: people, status: 403, token: person },
      { method: "GET", route: people, status: 400, token: backend, path: "/api/v1/spaces/-c1/people" },
      { method: "POST", route: tickets, status: 400, token: backend, body: {} },
      { method: "POST", route: tickets, status: 413, token: backend, body: { userId: "a".repeat(17_000) } },
      { method: "POST", route: tickets, status: 415, token: backend, body: "x", headers: { "Content-Type": "text/plain" } },
    ];
    for (const { method, route, status, path, ...options } of bad) {
      const answer = await h.call(method, path ?? address(route), options);
      expect(answer.status, `${method} ${route}`).toBe(status);
      expectValid(isError, answer.body, route);
      expect((openapi.paths[route]![method.toLowerCase()] as Tree).responses).toHaveProperty(String(status));
    }
  });

  it.skipIf(mutated)("names every error code of the source, and no other", () => {
    const codes = ((openapi.components.responses.Error!.content as Tree)["application/json"] as { schema: { properties: { error: Tree } } }).schema.properties.error["x-extensible-enum"];
    expect([...found(/new Refusal\(\d+, "([a-z-]+)"/g), "internal-error"].sort()).toEqual(codes);
  });

  it.each(calls.filter(({ body }) => body))("$method $route takes the body of the contract, and nothing more or less", async ({ method, route, body }) => {
    const valid = schemaAt("openapi", "paths", route, method.toLowerCase(), "requestBody", "content", "application/json", "schema");
    const whole = body as Tree;
    const samples = [whole, { ...whole, extra: 1 }, ...Object.keys(whole).map((key) => Object.fromEntries(Object.entries(whole).filter(([name]) => name !== key)))];
    for (const sample of samples) {
      const answer = await h.call(method, address(route), { token: backend, body: sample });
      expect(answer.status, JSON.stringify(sample)).toBe(valid(sample) ? 201 : 400);
    }
  });
});

describe("0000128 req-002: the socket follows the contract", () => {
  it("reads the frames of a page as the contract describes them", () => {
    const schemas = z.toJSONSchema(clientFrame, { io: "input" }) as unknown as { oneOf: { properties: { type: { const: string } } }[] };
    const fromPage = Object.fromEntries(schemas.oneOf.map((schema) => [schema.properties.type.const, schema]));
    // The writer of zod adds the type of each constant, which says nothing new.
    const plain = JSON.parse(JSON.stringify(fromPage, (key, value: Tree) => (typeof value === "object" && value !== null && "const" in value ? { const: value.const } : value))) as Tree;
    const both = [{ ...contract }, { ...contract, frames: { ...frames, fromPage: plain } }] as const;
    expect(compareContracts(both[0], both[1])).toEqual([]);
    expect(compareContracts(both[1], both[0])).toEqual([]);
  });

  it("sends every frame of the contract, in the form of the contract", async () => {
    let failing = false;
    const audio = fakeAudio({ token: () => (failing ? Promise.reject(new Error("no LiveKit")) : Promise.resolve("audio-token")) });
    const { enter, spaces, app } = await startLive({ audio, app: makeApp({ maxVoice: 1 }) });
    const ada = await enter("ada", { position: { x: 0, y: 0 } });
    const bo = await enter("bo");
    ada.send({ type: "ping" });
    ada.send({ type: "say", text: "hello", ref: "1" });
    bo.send({ type: "say", text: "from nowhere", ref: "2" });
    bo.send({ type: "say", text: " ", ref: "3", position: { x: 0, y: 0 } });
    ada.send({ type: "move", position: { x: 5, y: 5 }, facing: 90 });
    // A voice change takes a waiting move along, so the move goes first.
    await bo.next("moved");
    ada.send({ type: "voice", state: "live" });
    await ada.next("audio");
    bo.send({ type: "voice", state: "muted" });
    await until(() => bo.all("refused").length === 3);
    ada.send({ type: "voice", state: "off" });
    failing = true;
    ada.send({ type: "voice", state: "live" });
    await ada.next("refused");
    for (let i = 0; i < 11; i++) ada.send({ type: "say", text: "again", ref: "9" });
    bo.send({ type: "voice", state: "live" });
    spaces.post(app, "hall", { kind: "agent", id: "helper", name: "Helper" }, "an agent", { x: 1, y: 1 });
    await until(() => ada.all("refused").length >= 2);
    ada.socket.close();
    await bo.next("left");

    const sent: ServerFrame[] = [...ada.frames, ...bo.frames];
    for (const frame of sent) expectValid(schemaAt("frames", "fromService", frame.type), frame, frame.type);
    expect([...new Set(sent.map(({ type }) => type))].sort()).toEqual(Object.keys(frames.fromService).sort());
    expect(bo.all("welcome")[0]!.contract).toBe(CONTRACT_VERSION);
  });

  it.skipIf(mutated)("names every close code and reason of the source, and no other", () => {
    const listed = Object.entries(frames.closeCodes).flatMap(([code, reasons]) => reasons.map((reason) => `${code} ${reason}`));
    const codes = new Map(Object.entries(CLOSE_CODES));
    const pattern = /CLOSE_CODES\.(\w+), (?:reason: )?"([a-z-]+)"/g;
    const used = new Set([...source.matchAll(pattern)].map((match) => `${codes.get(match[1] as keyof typeof CLOSE_CODES)} ${match[2]}`));
    expect([...used].sort()).toEqual(listed.sort());
    expect(Object.keys(frames.closeCodes).map(Number).sort()).toEqual([...codes.values()].sort());
  });
});

describe("0000128 req-002: the limits follow the contract", () => {
  it("the defaults are those of the list of apps", () => {
    const [app] = parseApps(JSON.stringify(APPS_JSON));
    const { keep, hours, maxLength, perWindow, windowSeconds } = app!.messages;
    expect(limits.defaults).toEqual({
      maxPeople: app!.maxPeople,
      maxVoice: app!.maxVoice,
      nearest: app!.nearest,
      messagesKept: keep,
      messageHours: hours,
      messageLength: maxLength,
      messagesPerWindow: perWindow,
      messageWindowSeconds: windowSeconds,
    });
  });

  // It makes thousands of calls, and a mutation run would repeat them for each mutant.
  it.skipIf(mutated)("the fixed ones are those of the code", async () => {
    const { ticketSeconds, openTickets, ticketCallsPerMinute, removalCallsPerMinute, otherBackendCallsPerMinute, framesPerSecond, frameBurst, ...rest } = limits.fixed;
    expect(rest).toEqual({ connectionsPerPerson: MAX_CONNECTIONS, spacesPerApp: MAX_SPACES, frameBytes: MAX_FRAME_BYTES });
    const now = 1_000_000;
    const app = makeApp();
    const tickets = createTickets({ now: () => now });
    expect(Date.parse(tickets.issue(app, "s", "ada").expiresAt) - now).toBe(ticketSeconds! * 1000);
    for (let i = 1; i < openTickets!; i++) tickets.issue(app, "s", "ada");
    expect(() => tickets.issue(app, "s", "ada")).toThrow("rate-limited");

    // One fixed time keeps every call in one window.
    const h = await startHarness({ now: () => now });
    try {
      const token = await h.issuer.backend(h.board);
      const allowed = async (method: string, path: string, most: number) => {
        const statuses: number[] = [];
        for (let sent = 0; sent <= most; sent += 50) {
          const batch = Array.from({ length: Math.min(50, most + 1 - sent) }, () => h.call(method, path, { token }));
          statuses.push(...(await Promise.all(batch)).map(({ status }) => status));
        }
        return statuses.filter((status) => status !== 429).length;
      };
      // A ticket call with no body counts, and opens no ticket.
      expect(await allowed("POST", "/api/v1/spaces/s/tickets", ticketCallsPerMinute!)).toBe(ticketCallsPerMinute);
      expect(await allowed("DELETE", "/api/v1/spaces/s/people/ada", removalCallsPerMinute!)).toBe(removalCallsPerMinute);
      expect(await allowed("GET", "/api/v1/spaces/s/people", otherBackendCallsPerMinute!)).toBe(otherBackendCallsPerMinute);
    } finally {
      await h.close();
    }

    let time = now;
    const { enter } = await startLive({ now: () => time });
    const ada = await enter("ada");
    // The join took one of the burst.
    for (let i = 1; i < frameBurst!; i++) ada.send({ type: "ping" });
    await until(() => ada.all("pong").length === frameBurst! - 1);
    time += 1000;
    for (let i = 0; i <= framesPerSecond!; i++) ada.send({ type: "ping" });
    expect(await ada.closed).toEqual({ code: 4400, reason: "too-many-frames" });
    expect(ada.all("pong")).toHaveLength(frameBurst! - 1 + framesPerSecond!);
  }, 30_000);
});
