import { afterEach, describe, expect, it } from "vitest";
import { MAX_RESPONSE_BYTES, createBoardClient } from "../src/board-client.ts";
import { failure, rawServer, type RawServer } from "./raw-server.ts";

const TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ0ZXN0In0.c2lnbmF0dXJlLXBhcnQ";
const servers: RawServer[] = [];
const good = { id: "n1", x: 0, y: 0, w: 200, h: 120, text: "hi", colour: "#ffe58a" };

afterEach(async () => {
  for (const server of servers.splice(0)) await server.close();
});

async function client(body: string): Promise<ReturnType<typeof createBoardClient>> {
  const server = await rawServer((_request, response) => {
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(body);
  });
  servers.push(server);
  return createBoardClient({ baseUrl: server.base, token: TOKEN });
}

describe("req-002-agent-response-bounds: agent-mcp bounds what the server sends", () => {
  it("AC-1: the body cap is 8 MiB", () => {
    expect(MAX_RESPONSE_BYTES).toBe(8 * 1024 * 1024);
  });

  it("AC-1: a body past the cap gives bad-response", async () => {
    const server = await rawServer((_request, response) => {
      response.writeHead(200, { "Content-Type": "application/json" });
      const chunk = " ".repeat(1024 * 1024);
      for (let i = 0; i < 9; i++) response.write(chunk);
      response.end('{"notes":[]}');
    });
    servers.push(server);
    const api = createBoardClient({ baseUrl: server.base, token: TOKEN });
    expect((await failure(api.listNotes("alpha"))).code).toBe("bad-response");
  });

  it("AC-1: a body of exactly 8 MiB still parses", async () => {
    const json = JSON.stringify({ notes: [] });
    const api = await client(json + " ".repeat(MAX_RESPONSE_BYTES - json.length));
    expect(await api.listNotes("alpha")).toEqual([]);
  });

  it("AC-1: a success with no body gives bad-response", async () => {
    const api = createBoardClient({ baseUrl: "http://127.0.0.1:9", token: TOKEN, fetch: () => Promise.resolve(new Response(null, { status: 200 })) });
    expect((await failure(api.listNotes("alpha"))).code).toBe("bad-response");
  });

  it("AC-1: a body under the cap still parses", async () => {
    const api = await client(JSON.stringify({ notes: [good] }) + " ".repeat(1024 * 1024));
    expect(await api.listNotes("alpha")).toEqual([good]);
  });

  it.each([
    ["a width past the limit", { w: 5000 }],
    ["a height under the limit", { h: 10 }],
    ["text past 2000 characters", { text: "t".repeat(2001) }],
    ["a colour off the pattern", { colour: "red" }],
    ["an id off the pattern", { id: "bad id" }],
    ["a position past 1e9", { x: 2e9 }],
    ["a non-finite position", { y: Number.MAX_VALUE * 10 }],
  ])("AC-2: a note with %s gives bad-response", async (_name, change) => {
    const api = await client(JSON.stringify({ notes: [{ ...good, ...change }] }));
    expect((await failure(api.listNotes("alpha"))).code).toBe("bad-response");
  });

  it("AC-2: a note at each limit passes", async () => {
    const edge = { ...good, x: 1e9, y: -1e9, w: 2000, h: 40, text: "t".repeat(2000) };
    const api = await client(JSON.stringify({ note: edge }));
    expect(await api.updateNote("alpha", "n1", { text: "x" })).toEqual(edge);
  });
});
