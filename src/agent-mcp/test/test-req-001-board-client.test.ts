import { createServer, type IncomingMessage, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { BoardApiError, createBoardClient } from "../src/board-client.ts";
import { ConfigError, readConfig } from "../src/config.ts";

const TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ0ZXN0In0.c2lnbmF0dXJlLXBhcnQ";

interface Seen {
  method: string;
  path: string;
  auth: string | undefined;
  type: string | undefined;
  body: string;
}

type Answer = (request: IncomingMessage) => { status: number; body?: string } | "silent";

let server: Server | undefined;

async function stub(answer: Answer): Promise<{ base: string; seen: Seen[] }> {
  const seen: Seen[] = [];
  server = createServer((request, response) => {
    let body = "";
    request.on("data", (chunk) => (body += chunk));
    request.on("end", () => {
      seen.push({
        method: request.method ?? "",
        path: request.url ?? "",
        auth: request.headers.authorization,
        type: request.headers["content-type"],
        body,
      });
      const reply = answer(request);
      if (reply === "silent") return;
      response.writeHead(reply.status, { "Content-Type": "application/json" });
      response.end(reply.body);
    });
  });
  await new Promise<void>((resolve) => server!.listen(0, "127.0.0.1", resolve));
  return { base: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, seen };
}

afterEach(async () => {
  server?.closeAllConnections();
  await new Promise((resolve) => server?.close(resolve) ?? resolve(undefined));
  server = undefined;
});

const note = { id: "n1", x: 1, y: 2, w: 200, h: 120, text: "hi", colour: "#ffe066" };

async function codeOf(call: Promise<unknown>): Promise<BoardApiError> {
  const error = await call.then(
    () => undefined,
    (caught: unknown) => caught,
  );
  expect(error).toBeInstanceOf(BoardApiError);
  return error as BoardApiError;
}

describe("req-001-board-client: settings and route calls", () => {
  it("AC-1: refuses a missing token, a missing URL, and http to a public host, and accepts loopback http", () => {
    const message = (env: Record<string, string | undefined>) => {
      try {
        readConfig(env);
        return "passed";
      } catch (error) {
        expect(error).toBeInstanceOf(ConfigError);
        return (error as Error).message;
      }
    };
    expect(message({ BOARD_API_URL: "https://boards.example.com" })).toContain("AGENT_TOKEN");
    expect(message({ AGENT_TOKEN: TOKEN })).toContain("BOARD_API_URL");
    const clear = message({ AGENT_TOKEN: TOKEN, BOARD_API_URL: "http://boards.example.com" });
    expect(clear).toContain("BOARD_API_URL");
    expect(clear).not.toContain(TOKEN);
    expect(readConfig({ AGENT_TOKEN: TOKEN, BOARD_API_URL: "http://127.0.0.1:1234/" })).toEqual({
      baseUrl: "http://127.0.0.1:1234",
      token: TOKEN,
    });
    expect(readConfig({ AGENT_TOKEN: TOKEN, BOARD_API_URL: "https://boards.example.com" }).baseUrl).toBe(
      "https://boards.example.com",
    );
  });

  it("AC-2: sends each route's method, path, and body with the bearer token", async () => {
    const { base, seen } = await stub((request) => {
      if (request.method === "GET") return { status: 200, body: JSON.stringify({ notes: [note] }) };
      if (request.method === "POST") return { status: 201, body: JSON.stringify({ note }) };
      if (request.method === "PATCH") return { status: 200, body: JSON.stringify({ note }) };
      return { status: 204 };
    });
    const client = createBoardClient({ baseUrl: base, token: TOKEN });
    expect(await client.listNotes("alpha")).toEqual([note]);
    expect(await client.createNote("alpha", { x: 1, y: 2, text: "hi" })).toEqual(note);
    expect(await client.updateNote("alpha", "n1", { text: "yo" })).toEqual(note);
    expect(await client.deleteNote("alpha", "n1")).toBeUndefined();
    expect(seen.map(({ method, path, body }) => [method, path, body])).toEqual([
      ["GET", "/api/v1/boards/alpha/notes", ""],
      ["POST", "/api/v1/boards/alpha/notes", JSON.stringify({ x: 1, y: 2, text: "hi" })],
      ["PATCH", "/api/v1/boards/alpha/notes/n1", JSON.stringify({ text: "yo" })],
      ["DELETE", "/api/v1/boards/alpha/notes/n1", ""],
    ]);
    for (const request of seen) expect(request.auth).toBe(`Bearer ${TOKEN}`);
    expect(seen[1]?.type).toBe("application/json");
  });

  it("AC-3: turns refusals, bad answers, and silence into fixed codes without the token", async () => {
    const { base } = await stub((request) => {
      if (request.url?.startsWith("/api/v1/boards/ro/")) return { status: 403, body: JSON.stringify({ error: "read-only" }) };
      if (request.url?.startsWith("/api/v1/boards/broken/")) return { status: 500, body: "oops" };
      return "silent";
    });
    const client = createBoardClient({ baseUrl: base, token: TOKEN, timeoutMs: 200 });
    const refused = await codeOf(client.createNote("ro", { x: 0, y: 0 }));
    expect([refused.code, refused.status]).toEqual(["read-only", 403]);
    const broken = await codeOf(client.listNotes("broken"));
    expect([broken.code, broken.status]).toEqual(["http-500", 500]);
    const silent = await codeOf(client.listNotes("quiet"));
    expect(silent.code).toBe("unreachable");
    for (const error of [refused, broken, silent]) {
      expect(error.message).not.toContain(TOKEN);
      expect(JSON.stringify(error)).not.toContain(TOKEN);
    }
  });
});
