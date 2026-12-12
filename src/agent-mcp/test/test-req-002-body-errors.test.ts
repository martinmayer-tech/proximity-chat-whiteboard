import { afterEach, describe, expect, it } from "vitest";
import { createBoardClient } from "../src/board-client.ts";
import { failure, rawServer, type RawServer } from "./raw-server.ts";

const TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ0ZXN0In0.c2lnbmF0dXJlLXBhcnQ";
const servers: RawServer[] = [];

afterEach(async () => {
  for (const server of servers.splice(0)) await server.close();
});

async function answering(status: number, body: string): Promise<RawServer> {
  const server = await rawServer((_request, response) => {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(body);
  });
  servers.push(server);
  return server;
}

describe("req-002-body-errors: body failures give clear codes", () => {
  it("AC-1: a slow body gives unreachable", async () => {
    const server = await rawServer((_request, response) => {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.write('{"notes":[');
    });
    servers.push(server);
    const client = createBoardClient({ baseUrl: server.base, token: TOKEN, timeoutMs: 300 });
    expect((await failure(client.listNotes("alpha"))).code).toBe("unreachable");
  });

  it("AC-2: a list body of the wrong shape gives bad-response", async () => {
    const server = await answering(200, "{}");
    const client = createBoardClient({ baseUrl: server.base, token: TOKEN });
    expect((await failure(client.listNotes("alpha"))).code).toBe("bad-response");
  });

  it("AC-3: a note body of the wrong shape gives bad-response", async () => {
    const note = { id: "n1", x: "0", y: 0, w: 200, h: 120, text: "", colour: "#ffe58a" };
    const server = await answering(201, JSON.stringify({ note }));
    const client = createBoardClient({ baseUrl: server.base, token: TOKEN });
    expect((await failure(client.createNote("alpha", { x: 0, y: 0 }))).code).toBe("bad-response");
  });
});
