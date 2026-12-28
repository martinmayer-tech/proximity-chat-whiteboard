import { randomBytes } from "node:crypto";
import { Refusal, type App, type Tickets } from "./types.ts";

const TICKET_LIFE_MS = 60_000;
/** The most open tickets for one person and space. */
const MAX_OPEN = 5;

interface OpenTicket {
  appId: string;
  space: string;
  userId: string;
  expiresAt: number;
}

/**
 * One-time tickets, held in memory (ADR-0102). A restart voids them, and the backend issues new ones.
 * The rate cap on the backend routes bounds how many are open, so a walk over all of them stays cheap.
 */
export function createTickets({ now = Date.now }: { now?: () => number } = {}): Tickets {
  const open = new Map<string, OpenTicket>();

  const belongs = (held: OpenTicket, app: App, space: string, userId: string): boolean =>
    held.appId === app.id && held.space === space && held.userId === userId;

  return {
    issue(app, space, userId) {
      const time = now();
      let own = 0;
      for (const [ticket, held] of open) {
        if (held.expiresAt <= time) open.delete(ticket);
        else if (belongs(held, app, space, userId)) own += 1;
      }
      if (own >= MAX_OPEN) throw new Refusal(429, "rate-limited");
      const ticket = randomBytes(32).toString("base64url");
      const expiresAt = time + TICKET_LIFE_MS;
      open.set(ticket, { appId: app.id, space, userId, expiresAt });
      return { ticket, expiresAt: new Date(expiresAt).toISOString() };
    },
    take(app, space, userId, ticket) {
      const held = open.get(ticket);
      if (held === undefined) return false;
      // A ticket in the wrong hands is spent too, so nobody can try it twice.
      open.delete(ticket);
      return held.expiresAt > now() && belongs(held, app, space, userId);
    },
    void(app, space, userId) {
      for (const [ticket, held] of open) if (belongs(held, app, space, userId)) open.delete(ticket);
    },
  };
}
