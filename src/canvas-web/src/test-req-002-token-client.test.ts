import { describe, expect, it } from "vitest";
import { apiBaseFrom, createTokenClient, TokenApiError } from "./agent-tokens.ts";
import { contentSecurityPolicy } from "./csp.ts";

type Call = { url: string; method: string; headers: Record<string, string>; body?: string };

function fakeFetch(answers: Response[]) {
  const calls: Call[] = [];
  const fetchFn = (url: string, init: RequestInit = {}) => {
    calls.push({ url, method: init.method ?? "GET", headers: init.headers as Record<string, string>, body: init.body as string | undefined });
    const answer = answers.shift();
    return answer ? Promise.resolve(answer) : Promise.reject(new Error("no answer"));
  };
  return { calls, fetchFn };
}

const record = { id: "id-1", name: "bot", boards: ["alpha"], access: "read", createdAt: "x", expiresAt: "y", revokedAt: null };

describe("REQ-002 token client", () => {
  it("AC-1 calls each route with the bearer and names a refusal", async () => {
    const { calls, fetchFn } = fakeFetch([
      Response.json({ tokens: [record] }),
      Response.json({ ...record, token: "t.o.k" }, { status: 201 }),
      new Response(null, { status: 204 }),
      Response.json({ error: "too-many-tokens" }, { status: 409 }),
    ]);
    const client = createTokenClient("http://sync.test:1234", () => Promise.resolve("person"), fetchFn);
    expect(await client.list()).toEqual([record]);
    expect((await client.issue({ name: "bot", boards: ["alpha"], access: "read", expiresInDays: 30 })).token).toBe("t.o.k");
    await client.revoke("id-1");
    await expect(client.issue({ name: "bot", boards: ["alpha"], access: "read", expiresInDays: 30 })).rejects.toEqual(
      new TokenApiError("too-many-tokens"),
    );
    expect(calls.map((c) => `${c.method} ${c.url}`)).toEqual([
      "GET http://sync.test:1234/api/v1/agent-tokens",
      "POST http://sync.test:1234/api/v1/agent-tokens",
      "DELETE http://sync.test:1234/api/v1/agent-tokens/id-1",
      "POST http://sync.test:1234/api/v1/agent-tokens",
    ]);
    expect(calls.every((c) => c.headers["Authorization"] === "Bearer person")).toBe(true);
    expect(calls[1]?.headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(calls[1]?.body ?? "{}")).toEqual({ name: "bot", boards: ["alpha"], access: "read", expiresInDays: 30 });
  });

  it("AC-2 uses the HTTP origin of the sync URL, and the policy allows it", () => {
    expect(apiBaseFrom("ws://sync.test:1234")).toBe("http://sync.test:1234");
    expect(apiBaseFrom("wss://sync.test/")).toBe("https://sync.test");
    expect(contentSecurityPolicy({ syncUrl: "wss://sync.test" })).toMatch(/connect-src [^;]*https:\/\/sync\.test/);
    expect(contentSecurityPolicy({})).toMatch(/connect-src [^;]*http:\/\/\*:1234/);
  });
});
