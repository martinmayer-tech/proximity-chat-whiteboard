import { createApiCall, TokenApiError, type FetchFn } from "./agent-tokens.ts";
import { boardIdOf } from "./board-name.ts";

/** sync-server answers within 5 seconds, so a longer silence is a failure. */
export const TICKET_TIMEOUT_MS = 8000;

/**
 * Returns a source of one-time tickets for a board's voice space (ADR-0103).
 * A refusal rejects with the server's code, so the page can tell a lost membership from an outage.
 */
export function ticketSource(
  base: string,
  boardName: string,
  accessToken: () => Promise<string>,
  fetchFn: FetchFn = (url, init) => fetch(url, init),
  timeoutMs = TICKET_TIMEOUT_MS,
): () => Promise<string> {
  // A redirect would carry the sign-in to another address.
  const call = createApiCall(base, accessToken, (url, init) => fetchFn(url, { ...init, redirect: "error", signal: AbortSignal.timeout(timeoutMs) }));
  const path = `/api/v1/boards/${boardIdOf(boardName)}/space-ticket`;
  return async () => {
    const body = (await (await call(path, "POST")).json()) as { ticket?: unknown } | null;
    if (typeof body?.ticket !== "string" || body.ticket === "") throw new TokenApiError("bad-answer");
    return body.ticket;
  };
}
