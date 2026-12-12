import { afterEach, describe, expect, it } from "vitest";
import { createBoardClient } from "../src/board-client.ts";
import { failure, rawServer, type RawServer } from "./raw-server.ts";

const TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ0ZXN0In0.c2lnbmF0dXJlLXBhcnQ";
const servers: RawServer[] = [];

afterEach(async () => {
  for (const server of servers.splice(0)) await server.close();
});

describe("req-001-no-redirects: the client never follows a redirect", () => {
  it("AC-1: a redirect gives its status code", async () => {
    const target = await rawServer((_request, response) => {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ notes: [] }));
    });
    const board = await rawServer((request, response) => {
      response.writeHead(302, { Location: `${target.base}${request.url ?? ""}` });
      response.end();
    });
    servers.push(target, board);
    const client = createBoardClient({ baseUrl: board.base, token: TOKEN, timeoutMs: 2000 });
    const error = await failure(client.listNotes("alpha"));
    expect([error.code, error.status]).toEqual(["http-302", 302]);
    expect(target.paths).toEqual([]);
  });
});
