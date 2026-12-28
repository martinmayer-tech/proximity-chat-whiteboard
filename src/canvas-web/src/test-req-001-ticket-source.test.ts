import { describe, expect, it, vi } from "vitest";
import { TokenApiError, type FetchFn } from "./agent-tokens.ts";
import { TICKET_TIMEOUT_MS, ticketSource } from "./space-ticket.ts";

const person = () => Promise.resolve("person");
const answering = (response: Response) => vi.fn<FetchFn>(() => Promise.resolve(response));

describe("req-001-ticket-source: the page asks sync-server for a space ticket", () => {
  it("AC-1: posts to the board's route with the sign-in, follows no redirect, and returns the ticket", async () => {
    const fetchFn = answering(Response.json({ ticket: "one-time", expiresAt: "2026-12-28T00:00:00Z" }, { status: 201 }));
    expect(await ticketSource("http://sync.test:1234", "board:team-a", person, fetchFn)()).toBe("one-time");
    const [url, init] = fetchFn.mock.calls[0]!;
    expect(url).toBe("http://sync.test:1234/api/v1/boards/team-a/space-ticket");
    expect(init).toMatchObject({ method: "POST", headers: { Authorization: "Bearer person" }, redirect: "error" });
    expect(init?.body).toBeUndefined();
  });

  it("AC-1: each call asks for a new ticket", async () => {
    const fetchFn = vi.fn(() => Promise.resolve(Response.json({ ticket: "one-time" }, { status: 201 })));
    const ticket = ticketSource("http://sync.test", "board:a", person, fetchFn);
    await ticket();
    await ticket();
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it("AC-1: a refusal rejects with the server's code", async () => {
    const fetchFn = answering(Response.json({ error: "not-a-member" }, { status: 403 }));
    await expect(ticketSource("http://sync.test", "board:a", person, fetchFn)()).rejects.toEqual(new TokenApiError("not-a-member"));
  });

  it.each([{}, { ticket: 5 }, { ticket: "" }, null])("AC-1: an answer with no ticket fails: %j", async (body) => {
    await expect(ticketSource("http://sync.test", "board:a", person, answering(Response.json(body, { status: 201 })))()).rejects.toEqual(new TokenApiError("bad-answer"));
  });

  it("AC-1: a silent server fails after the time limit", async () => {
    expect(TICKET_TIMEOUT_MS).toBe(8000);
    const silent = (_url: string, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => init?.signal?.addEventListener("abort", () => reject(init.signal?.reason as Error)));
    await expect(ticketSource("http://sync.test", "board:a", person, silent, 20)()).rejects.toMatchObject({ name: "TimeoutError" });
  });
});
