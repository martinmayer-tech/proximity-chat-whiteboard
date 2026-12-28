import { AuthUnavailable } from "./auth.ts";
import { closeAtExpiry } from "./expiry.ts";

/** Shortest gap between two token checks on one connection (ADR-0092). */
export const RENEW_GAP_MS = 1000;

export interface TokenSessionOptions {
  /** Expiry of the token that opened the connection, in milliseconds since the epoch. */
  expiresAt: number | undefined;
  /** Checks a renewed token, and resolves with its expiry. Throws AuthUnavailable when it can't run. */
  check(token: string): Promise<number | undefined>;
  onExpired: () => void;
  /** Gets the error of the check that refused the token. */
  onRefused: (err: unknown) => void;
  onUnavailable: () => void;
}

export interface TokenSession {
  /** Checks a renewed token. A refused one ends the session. */
  renew(token: string): void;
  /** Stops the timers. The server calls it when the connection closes. */
  end(): void;
}

/** Holds the expiry of one connection, and moves it when a renewed token passes its check (ADR-0092). */
export function createTokenSession(options: TokenSessionOptions): TokenSession {
  let expiresAt = options.expiresAt;
  let cancel = closeAtExpiry(expiresAt, options.onExpired);
  let ended = false;
  // Hocuspocus neither awaits nor caps token messages, so one check runs at a time and only the newest token waits.
  let busy = false;
  let waiting: string | undefined;
  let gap: ReturnType<typeof setTimeout> | undefined;

  function end(): void {
    ended = true;
    waiting = undefined;
    cancel();
    clearTimeout(gap);
  }

  /** A later expiry moves the timer. An earlier one never does. */
  function extend(next: number | undefined): void {
    if (expiresAt === undefined || next === undefined || next <= expiresAt) return;
    expiresAt = next;
    cancel();
    cancel = closeAtExpiry(expiresAt, options.onExpired);
  }

  async function run(token: string): Promise<void> {
    busy = true;
    try {
      const next = await options.check(token);
      if (!ended) extend(next);
    } catch (err) {
      // The connection may close while the check runs. Then nothing is left to refuse.
      if (ended) return;
      if (err instanceof AuthUnavailable) {
        options.onUnavailable();
      } else {
        end();
        options.onRefused(err);
        return;
      }
    }
    if (ended) return;
    gap = setTimeout(() => {
      busy = false;
      const token = waiting;
      waiting = undefined;
      if (token !== undefined) void run(token);
    }, RENEW_GAP_MS);
    gap.unref?.();
  }

  return {
    renew(token) {
      if (ended) return;
      if (busy) waiting = token;
      else void run(token);
    },
    end,
  };
}
