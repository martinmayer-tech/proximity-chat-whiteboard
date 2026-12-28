import { afterEach, describe, expect, it, vi } from "vitest";
import { createMemoryMembership, type MembershipStore } from "../src/membership.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { visitBoard } from "./board-visit.ts";
import { openStream } from "./stream-client.ts";

let h: AgentHarness;
afterEach(() => h.close());

function issue(person: string, boards: string[]): Promise<Response> {
  return fetch(`${h.base}/api/v1/agent-tokens`, {
    method: "POST",
    headers: { Authorization: `Bearer ${person}`, "Content-Type": "application/json" },
    body: JSON.stringify({ name: "agent", boards, access: "write" }),
  });
}

function notes(token: string, method = "GET", body?: unknown): Promise<Response> {
  return fetch(`${h.base}/api/v1/boards/alpha/notes`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

describe("req-003-agent-membership: an agent token follows its owner", () => {
  it("AC-1 and AC-3: a person issues tokens for their own boards only, and claims none", async () => {
    h = await startAgentHarness();
    const [ada, grace] = [await h.issuer.token("ada"), await h.issuer.token("grace")];
    await h.admit(ada);
    await h.admit(grace, "beta");
    for (const boards of [["alpha", "beta"], ["free"], ["alpha", "free"]]) {
      const refused = await issue(ada, boards);
      expect(refused.status).toBe(403);
      expect(await refused.json()).toEqual({ error: "not-a-member" });
    }
    expect(await h.members.list("board:free")).toEqual([]);
    const listed = await fetch(`${h.base}/api/v1/agent-tokens`, { headers: { Authorization: `Bearer ${ada}` } });
    expect(await listed.json()).toEqual({ tokens: [] });
    expect((await issue(ada, ["alpha"])).status).toBe(201);
  });

  it("AC-2: a token of a former member gets no route, socket, or stream", async () => {
    h = await startAgentHarness();
    const [ada, grace] = [await h.issuer.token("ada"), await h.issuer.token("grace")];
    await h.admit(ada);
    const { token } = await h.issue(grace, "write");
    expect((await notes(token)).status).toBe(200);
    await h.members.remove("board:alpha", "grace");

    for (const refused of [await notes(token), await notes(token, "POST", { x: 0, y: 0 })]) {
      expect(refused.status).toBe(403);
      expect(await refused.json()).toEqual({ error: "not-a-member" });
    }
    await expect(visitBoard(h, "alpha", token)).rejects.toThrow("not-a-member");
    await expect(openStream(h, token).opened).rejects.toThrow('403 {"error":"not-a-member"}');
  });

  /** Once armed, the first check of a request passes, and the next one finds the owner removed. */
  function racingMembers() {
    const memory = createMemoryMembership();
    let checks = -Infinity;
    const members: MembershipStore = { ...memory, memberOf: (...args) => ((checks += 1) > 1 ? Promise.resolve([]) : memory.memberOf(...args)) };
    return { members, arm: () => (checks = 0), checks: () => checks };
  }

  it("AC-2: a removal while the request body arrives stops the write", async () => {
    const race = racingMembers();
    h = await startAgentHarness({ members: race.members });
    const { token } = await h.issue(await h.issuer.token("ada"), "write");
    race.arm();
    const refused = await notes(token, "POST", { x: 0, y: 0 });
    expect(refused.status).toBe(403);
    expect(await refused.json()).toEqual({ error: "not-a-member" });
    expect(race.checks()).toBe(2);
  });

  it("AC-2: a removal while a socket or stream opens closes it", async () => {
    const race = racingMembers();
    h = await startAgentHarness({ members: race.members });
    const { token } = await h.issue(await h.issuer.token("ada"), "write");
    race.arm();
    const stream = openStream(h, token);
    expect(await stream.closed).toEqual({ code: 4403, reason: "not-a-member" });
    race.arm();
    // The close can land before the first sync. The client then reconnects, and the server refuses it.
    const outcome = visitBoard(h, "alpha", token).then(
      async (page) => {
        await vi.waitFor(() => expect(page.closed()).not.toBe(""), { timeout: 1500 });
        page.leave();
        return page.closed();
      },
      (err: Error) => err.message,
    );
    expect(await outcome).toMatch(/not-a-member$/);
    expect(race.checks()).toBeGreaterThan(1);
  });

  it("a membership store that fails answers 503 to an agent and to an issue", async () => {
    const memory = createMemoryMembership();
    let failing = false;
    const members: MembershipStore = {
      ...memory,
      memberOf: (...args) => (failing ? Promise.reject(new Error("database down")) : memory.memberOf(...args)),
    };
    h = await startAgentHarness({ members });
    const ada = await h.issuer.token("ada");
    const { token } = await h.issue(ada, "read");
    failing = true;
    for (const refused of [await notes(token), await issue(ada, ["alpha"])]) {
      expect(refused.status).toBe(503);
      expect(await refused.json()).toEqual({ error: "auth-unavailable" });
    }
  });
});
