import { beforeEach, describe, expect, it } from "vitest";
import { parseApps } from "../src/apps.ts";
import { createTickets } from "../src/tickets.ts";
import type { App, Tickets } from "../src/types.ts";
import { APPS_JSON } from "./http-harness.ts";

describe("req-002-tickets", () => {
  const [board, lobby] = parseApps(JSON.stringify(APPS_JSON)) as [App, App];
  let now: number;
  let tickets: Tickets;
  beforeEach(() => {
    now = Date.parse("2026-01-01T00:00:00Z");
    tickets = createTickets({ now: () => now });
  });

  it("admits once, for the app, space, and person", () => {
    const { ticket, expiresAt } = tickets.issue(board, "s1", "ada");
    expect(expiresAt).toBe("2026-01-01T00:01:00.000Z");
    expect(ticket).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(tickets.take(board, "s1", "ada", ticket)).toBe(true);
    expect(tickets.take(board, "s1", "ada", ticket)).toBe(false);
    expect(tickets.take(board, "s1", "ada", "unknown")).toBe(false);
  });

  it.each([
    ["another app", lobby, "s1", "ada"],
    ["another space", board, "s2", "ada"],
    ["another person", board, "s1", "bob"],
  ])("refuses a ticket for %s, and spends it", (_what, app, space, userId) => {
    const { ticket } = tickets.issue(board, "s1", "ada");
    expect(tickets.take(app, space, userId, ticket)).toBe(false);
    expect(tickets.take(board, "s1", "ada", ticket)).toBe(false);
  });

  it("refuses a ticket after 60 seconds", () => {
    const first = tickets.issue(board, "s1", "ada").ticket;
    const second = tickets.issue(board, "s1", "ada").ticket;
    now += 59_999;
    expect(tickets.take(board, "s1", "ada", first)).toBe(true);
    now += 1;
    expect(tickets.take(board, "s1", "ada", second)).toBe(false);
  });

  it("holds at most 5 open tickets for one person and space", () => {
    const [first] = Array.from({ length: 5 }, () => tickets.issue(board, "s1", "ada").ticket);
    expect(() => tickets.issue(board, "s1", "ada")).toThrow(expect.objectContaining({ status: 429, code: "rate-limited" }));
    tickets.issue(board, "s1", "bob");
    tickets.issue(board, "s2", "ada");
    tickets.issue(lobby, "s1", "ada");
    tickets.take(board, "s1", "ada", String(first));
    tickets.issue(board, "s1", "ada");
    expect(() => tickets.issue(board, "s1", "ada")).toThrow();
    now += 60_000;
    expect(tickets.issue(board, "s1", "ada").ticket).toBeTruthy();
  });

  it("voids the open tickets of one person in one space", () => {
    const own = [tickets.issue(board, "s1", "ada").ticket, tickets.issue(board, "s1", "ada").ticket];
    const bob = tickets.issue(board, "s1", "bob").ticket;
    const elsewhere = tickets.issue(board, "s2", "ada").ticket;
    const otherApp = tickets.issue(lobby, "s1", "ada").ticket;
    tickets.void(board, "s1", "ada");
    for (const ticket of own) expect(tickets.take(board, "s1", "ada", ticket)).toBe(false);
    expect(tickets.take(board, "s1", "bob", bob)).toBe(true);
    expect(tickets.take(board, "s2", "ada", elsewhere)).toBe(true);
    expect(tickets.take(lobby, "s1", "ada", otherApp)).toBe(true);
  });

  it("uses the real clock by default", () => {
    const left = Date.parse(createTickets().issue(board, "s1", "ada").expiresAt) - Date.now();
    expect(left).toBeGreaterThan(55_000);
    expect(left).toBeLessThanOrEqual(60_000);
  });
});
