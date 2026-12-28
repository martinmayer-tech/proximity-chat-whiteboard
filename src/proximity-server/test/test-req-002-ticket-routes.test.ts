import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { startHarness, type Harness } from "./http-harness.ts";

describe("req-002-ticket-routes", () => {
  let h: Harness;
  let backend: string;
  beforeEach(async () => {
    h = await startHarness();
    backend = await h.issuer.backend(h.board);
  });
  afterEach(() => h.close());

  it("issues a ticket that admits the person once, for the caller's app", async () => {
    const answer = await h.call("POST", "/api/v1/spaces/s1/tickets", { token: backend, body: { userId: "ada" } });
    expect(answer.status).toBe(201);
    const { ticket, expiresAt } = answer.body as { ticket: string; expiresAt: string };
    expect(Date.parse(expiresAt)).toBeGreaterThan(Date.now() + 50_000);
    expect(h.tickets.take(h.board, "s1", "ada", ticket)).toBe(true);
    expect(h.tickets.take(h.board, "s1", "ada", ticket)).toBe(false);
    expect(h.logs.join("")).not.toContain(ticket);
  });

  it("refuses a sixth open ticket", async () => {
    const issue = () => h.call("POST", "/api/v1/spaces/s1/tickets", { token: backend, body: { userId: "ada" } });
    for (let count = 0; count < 5; count += 1) expect((await issue()).status).toBe(201);
    expect(await issue()).toMatchObject({ status: 429, body: { error: "rate-limited" } });
  });

  it("refuses a bad person id or an extra field", async () => {
    for (const body of [{}, { userId: "" }, { userId: 7 }, { userId: "zoë" }, { userId: "a".repeat(129) }, { userId: "ada", space: "s2" }]) {
      const answer = await h.call("POST", "/api/v1/spaces/s1/tickets", { token: backend, body });
      expect(answer, JSON.stringify(body)).toMatchObject({ status: 400, body: { error: "invalid-request" } });
    }
  });

  it("removes a person, and voids their tickets first", async () => {
    const { ticket } = h.tickets.issue(h.board, "s1", "a/b c");
    const answer = await h.call("DELETE", `/api/v1/spaces/s1/people/${encodeURIComponent("a/b c")}`, { token: backend });
    expect(answer).toMatchObject({ status: 204, body: "" });
    expect(h.spaces.calls).toEqual([["remove", "board", "s1", "a/b c"]]);
    expect(h.tickets.take(h.board, "s1", "a/b c", ticket)).toBe(false);
    for (const id of ["%zz", "%0a", "a".repeat(129), ""]) {
      expect((await h.call("DELETE", `/api/v1/spaces/s1/people/${id}`, { token: backend })).status, id).toBe(400);
    }
  });
});
