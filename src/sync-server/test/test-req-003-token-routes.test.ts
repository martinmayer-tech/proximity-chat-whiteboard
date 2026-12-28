import pino from "pino";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createMemoryMembership } from "../src/membership.ts";
import { createSyncServer, type SyncServer, type SyncServerOptions } from "../src/server.ts";
import { admit } from "./admit.ts";
import { startPersonIssuer, testSecret, type PersonIssuer } from "./person-tokens.ts";

const silent = pino({ level: "silent" });
let issuer: PersonIssuer;
const servers: SyncServer[] = [];

beforeAll(async () => {
  issuer = await startPersonIssuer();
});

afterAll(() => issuer.close());

afterEach(async () => {
  while (servers.length) await servers.pop()?.destroy();
});

async function start(options: Partial<SyncServerOptions> = {}): Promise<string> {
  const members = createMemoryMembership();
  await admit(members, await issuer.token("user-ada"));
  const server = createSyncServer({ port: 0, members, logger: silent, auth: issuer.settings, agentTokenSecret: testSecret(), ...options });
  servers.push(server);
  await server.listen();
  return `http://127.0.0.1:${server.port}/api/v1/agent-tokens`;
}

interface Call {
  method?: string;
  bearer?: string;
  body?: string;
  headers?: Record<string, string>;
  path?: string;
}

function call(url: string, { method = "GET", bearer, body, headers = {}, path = "" }: Call): Promise<Response> {
  return fetch(`${url}${path}`, {
    method,
    headers: {
      ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body,
  });
}

const writeAlpha = JSON.stringify({ name: "Research agent", boards: ["alpha"], access: "write" });

describe("req-003-token-routes: people manage their agent tokens", () => {
  it("AC-1: a person issues a token once and lists its record", async () => {
    const url = await start();
    const ada = await issuer.token("user-ada");

    const issued = await call(url, { method: "POST", bearer: ada, body: writeAlpha });
    expect(issued.status).toBe(201);
    expect(issued.headers.get("cache-control")).toBe("no-store");
    const created = (await issued.json()) as Record<string, unknown>;
    expect(created).toMatchObject({ name: "Research agent", boards: ["alpha"], access: "write", revokedAt: null });
    expect(created.token).toMatch(/^eyJ[\w-]+\.[\w-]+\.[\w-]+$/);

    const listed = await call(url, { bearer: ada });
    expect(listed.status).toBe(200);
    const { tokens } = (await listed.json()) as { tokens: Record<string, unknown>[] };
    expect(tokens).toHaveLength(1);
    expect(tokens[0]?.id).toBe(created.id);
    expect(tokens[0]).not.toHaveProperty("token");
  });

  it("AC-2: the routes refuse bad callers and bad requests", async () => {
    const url = await start();
    const ada = await issuer.token("user-ada");
    const agent = ((await (await call(url, { method: "POST", bearer: ada, body: writeAlpha })).json()) as { token: string }).token;

    expect((await call(url, {})).status).toBe(401);
    expect((await call(url, { bearer: agent })).status).toBe(401);
    expect((await call(url, { bearer: "not-a-token" })).status).toBe(401);
    expect((await call(url, { method: "POST", bearer: ada, body: '{"name":"x"}' })).status).toBe(400);
    expect((await call(url, { method: "POST", bearer: ada, body: "{" })).status).toBe(400);
    expect((await call(url, { method: "POST", bearer: ada, body: "x".repeat(5000) })).status).toBe(413);
    expect((await call(url, { bearer: ada, headers: { Origin: "https://evil.example" } })).status).toBe(403);
    expect((await call(url, { method: "PUT", bearer: ada })).status).toBe(405);

    for (let i = 1; i < 50; i += 1) await call(url, { method: "POST", bearer: ada, body: writeAlpha });
    const over = await call(url, { method: "POST", bearer: ada, body: writeAlpha });
    expect(over.status).toBe(409);
    expect(await over.json()).toEqual({ error: "too-many-tokens" });

    const off = await start({ agentTokenSecret: undefined });
    expect((await call(off, { bearer: ada })).status).toBe(503);
  });

  it("AC-3: only the owner revokes a token", async () => {
    const url = await start();
    const ada = await issuer.token("user-ada");
    const grace = await issuer.token("user-grace");
    const { id } = (await (await call(url, { method: "POST", bearer: ada, body: writeAlpha })).json()) as { id: string };

    expect((await call(url, { method: "DELETE", bearer: grace, path: `/${id}` })).status).toBe(404);
    expect((await call(url, { method: "DELETE", bearer: ada, path: `/${id}` })).status).toBe(204);
    expect((await call(url, { method: "DELETE", bearer: ada, path: `/${id}` })).status).toBe(404);
    expect((await call(url, { method: "DELETE", bearer: ada, path: "/not-a-uuid" })).status).toBe(404);

    const { tokens } = (await (await call(url, { bearer: ada })).json()) as { tokens: { revokedAt: string | null }[] };
    expect(tokens[0]?.revokedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    const graceList = (await (await call(url, { bearer: grace })).json()) as { tokens: unknown[] };
    expect(graceList.tokens).toEqual([]);
  });
});
