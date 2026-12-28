import { WebSocketStatus } from "@hocuspocus/provider";

// Rules for the failure messages on a board page (ADR-0020). Pure apart from timers,
// so Vitest runs them in Node.

/** The size cap's close reason (ADR-0016). */
const BOARD_TOO_LARGE = "board-too-large";

/** The close reason when the server resets the board history. The page recovers, so this is not a refusal. */
export const BOARD_RESET = "board-reset";
/** The close reason when the access token expires. The page reconnects with a fresh one (ADR-0083). */
export const TOKEN_EXPIRED = "token-expired";

/** Close reasons that end this board for the page. Other close reasons are ordinary drops. */
const REFUSING_CLOSES = [BOARD_TOO_LARGE, "not-a-member", "auth-unavailable"];

/** True when a refusal speaks to the sign-in itself. Other refusals keep the person signed in (ADR-0036). */
export function signsOut(reason: string): boolean {
  return reason === "unauthorised";
}

/** Holds the first refusal reason for one board page. */
export interface Refusal {
  reason: () => string | null;
  subscribe: (listener: () => void) => () => void;
  /** For the provider's `onAuthenticationFailed` setting. */
  onAuthenticationFailed: (data: { reason: string }) => void;
  /** For the provider's `onClose` setting. */
  onClose: (data: { event: { reason?: string } }) => void;
}

/**
 * Creates the refusal store. The first reason stays until the page reloads or the
 * board changes, because the provider opens no new connection for a refused document.
 */
export function createRefusal(): Refusal {
  let current: string | null = null;
  const listeners = new Set<() => void>();
  const refuse = (reason: string) => {
    if (current !== null) return;
    current = reason;
    console.warn(`sync-server refused this board: ${reason.slice(0, 64)}`);
    for (const listener of listeners) listener();
  };
  return {
    reason: () => current,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    onAuthenticationFailed: ({ reason }) => refuse(reason),
    onClose: ({ event }) => {
      if (event.reason !== undefined && REFUSING_CLOSES.includes(event.reason)) refuse(event.reason);
    },
  };
}

export interface Notice {
  kind: "offline" | "refused";
  text: string;
}

const STAYS_LOCAL = "Changes stay on this device only.";

/** Fixed sentences per reason. The page never shows text from the server. */
function refusalText(reason: string, origin: string): string {
  switch (reason) {
    case "origin-not-allowed":
      return `The sync server does not accept pages from ${origin}. ${STAYS_LOCAL}`;
    case "invalid-board-name":
      return `The sync server does not accept this board name. ${STAYS_LOCAL}`;
    case "unauthorised":
      return `The sync server did not accept your sign-in. ${STAYS_LOCAL}`;
    case "auth-unavailable":
      return `The sync server can't check sign-ins right now. Reload the page to try again. ${STAYS_LOCAL}`;
    case BOARD_TOO_LARGE:
      return "This board is full, so the server stopped saving changes. Delete notes, then reload the page.";
    default:
      return `The sync server refused this board. ${STAYS_LOCAL}`;
  }
}

/** The notice after a history reset, with how many local notes were reapplied. */
export function resetNoticeText(count: number): string {
  const base = "The board history was reset.";
  if (count === 0) return base;
  if (count === 1) return `${base} 1 note from this browser was reapplied.`;
  return `${base} ${count} notes from this browser were reapplied.`;
}

/** The banner for the socket status and refusal, or null when the board syncs. A refusal wins. */
export function connectionNotice(status: WebSocketStatus, refusal: string | null, origin: string): Notice | null {
  if (refusal !== null) return { kind: "refused", text: refusalText(refusal, origin) };
  if (status !== WebSocketStatus.Connected) return { kind: "offline", text: "Disconnected, retrying" };
  return null;
}

/** The board start gets this long before the page shows the start message. */
export const BOARD_START_LIMIT_MS = 10_000;
export const BOARD_START_FAILED = "The board can't start its drawing surface. Close other board tabs, then reload the page.";
export const BOARD_STOPPED = "The board's drawing surface stopped. Reload the page if the board stays blank.";

/** Passes the start through, and calls `onLate` once if it has not settled within `ms`. */
export function startWithin<T>(start: Promise<T>, ms: number, onLate: () => void): Promise<T> {
  const timer = setTimeout(onLate, ms);
  return start.finally(() => clearTimeout(timer));
}
