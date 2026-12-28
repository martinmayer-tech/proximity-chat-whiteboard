import { afterAll, beforeAll, describe, expect, it } from "vitest";
import WebSocket from "ws";
import { createProximityClient } from "../src/proximity.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { startService, type ServiceProcess } from "./service-process.ts";

/** Joins the space of `board:-x` as a page does. Gives the first frame, or the close as `code:reason`. */
function join(service: ServiceProcess, accessToken: string, ticket: string): Promise<{ first: string; closed: Promise<string> }> {
  const socket = new WebSocket(`ws://127.0.0.1:${service.port}/api/v1/spaces/board%3A-x/live`, { headers: { Origin: "http://localhost:5173" } });
  const closed = new Promise<string>((resolve) => socket.once("close", (code, reason) => resolve(`${code}:${reason.toString()}`)));
  socket.once("open", () => socket.send(JSON.stringify({ type: "join", accessToken, ticket })));
  return new Promise((resolve, reject) => {
    socket.once("error", reject);
    socket.once("message", (data: Buffer) => resolve({ first: (JSON.parse(data.toString()) as { type: string }).type, closed }));
    void closed.then((first) => resolve({ first, closed }));
  });
}

describe("req-001-real-space: tickets and removals against the real service", () => {
  let service: ServiceProcess;
  let h: AgentHarness;
  beforeAll(async () => {
    service = await startService();
    h = await startAgentHarness({ auth: service.auth, proximity: createProximityClient(service.proximity) });
  }, 20_000);
  afterAll(async () => {
    await h.close();
    await service.close();
  });

  const ask = async (token: string) => {
    const response = await fetch(`${h.base}/api/v1/boards/-x/space-ticket`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    return { status: response.status, body: (await response.json()) as { ticket: string; expiresAt: string } };
  };

  it("AC-1 and AC-2: a member joins with the ticket once, and a removal ends it", async () => {
    const [ada, bea] = [await service.person("ada"), await service.person("bea")];
    await h.admit(ada, "-x");
    await h.admit(bea, "-x");
    const { status, body } = await ask(bea);
    expect(status).toBe(201);
    expect(Date.parse(body.expiresAt)).toBeGreaterThan(Date.now() + 50_000);
    const page = await join(service, bea, body.ticket);
    expect(page.first).toBe("welcome");
    expect((await join(service, bea, body.ticket)).first).toBe("4403:ticket");

    const unused = (await ask(bea)).body.ticket;
    const removed = await fetch(`${h.base}/api/v1/boards/-x/members/bea`, { method: "DELETE", headers: { Authorization: `Bearer ${ada}` } });
    expect(removed.status).toBe(204);
    expect(await page.closed).toBe("4403:removed");
    // The removal also voids a ticket that the person kept back.
    expect((await join(service, bea, unused)).first).toBe("4403:ticket");
    expect((await ask(bea)).status).toBe(403);
  });
});
