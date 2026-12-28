/**
 * The client of the proximity service, which carries the voice of each board (ADR-0103).
 * It imports nothing else of this server, so a check inside the container can use it alone.
 */
import { setTimeout as delay } from "node:timers/promises";
import type { Logger } from "pino";
import { z } from "zod";

export interface ProximitySettings {
  /** The internal address of the service, with no trailing slash. */
  url: string;
  /** The token endpoint of the realm. */
  tokenUrl: string;
  clientId: string;
  clientSecret: string;
}

export interface ProximityOptions extends ProximitySettings {
  logger?: Pick<Logger, "warn" | "error">;
  now?: () => number;
  /** One deadline for everything behind a ticket or one try of a removal. */
  timeoutMs?: number;
  /** The rest after a failed token request, so an outage doesn't flood Keycloak. */
  tokenPauseMs?: number;
  /** The first and the longest wait between tries of a removal. */
  removalRetry?: { firstMs: number; mostMs: number };
  /** The most removals that wait for another try. One past it gets a single try. */
  maxRemovals?: number;
}

export interface SpaceTicket {
  ticket: string;
  expiresAt: string;
}

export interface ProximityClient {
  /** Asks for a ticket that admits the person to the space once. Throws a SpaceFault. */
  ticket(space: string, userId: string): Promise<SpaceTicket>;
  /**
   * Puts the person out of the space. It returns at once, and tries again in the background until it works
   * or the person is a member again.
   */
  remove(space: string, userId: string, isMember: () => Promise<boolean>): void;
  /** Gives each open removal one last try, and waits for them. */
  close(): Promise<void>;
}

/** Why the service gave no ticket. */
// Node strips types without transforms, so the classes use no constructor parameter properties.
export class SpaceFault extends Error {
  readonly code: "rate-limited" | "space-unavailable";
  constructor(code: SpaceFault["code"]) {
    super(code);
    this.code = code;
  }
}

/** An answer with a status that the call can't use. */
class BadStatus extends Error {
  readonly status: number;
  constructor(status: number) {
    super("bad status");
    this.status = status;
  }
}

/** A token is renewed this long before it expires, so it never expires on its way. */
const RENEW_EARLY_MS = 30_000;
const DEFAULT_RETRY = { firstMs: 1000, mostMs: 30_000 };
const DEFAULT_MAX_REMOVALS = 1000;
/** A removal that is open for this long needs an operator, so the log names it once. */
const LATE_MS = 600_000;
/** The ids that the service takes. A path of dots alone would name another route. */
const PERSON_ID = /^(?!\.{1,2}$)[\x20-\x7e]{1,128}$/;

const tokenAnswer = z.object({ access_token: z.string().min(1), expires_in: z.number() });
const ticketAnswer = z.object({ ticket: z.string().min(1), expiresAt: z.string().min(1) });

/** What a log may hold of a failed call: a status or an error code, never its text. */
function reasonOf(err: unknown): string {
  if (err instanceof BadStatus) return `status-${err.status}`;
  if (!(err instanceof Error)) return "unknown";
  return (err.cause as { code?: string } | undefined)?.code ?? err.name;
}

/** Drops the body of an answer that nobody reads, so its connection can serve the next call. */
async function discard(response: Response): Promise<void> {
  await response.body?.cancel();
}

/** Waits for shared work, but no longer than the caller's own deadline. */
function until<T>(signal: AbortSignal, work: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason as Error), { once: true });
    work.then(resolve, reject);
  });
}

export function createProximityClient(options: ProximityOptions): ProximityClient {
  const { url, tokenUrl, clientId, clientSecret, logger, now = Date.now, timeoutMs = 5000, tokenPauseMs = 2000 } = options;
  const { firstMs, mostMs } = options.removalRetry ?? DEFAULT_RETRY;
  const maxRemovals = options.maxRemovals ?? DEFAULT_MAX_REMOVALS;
  let held: { value: string; renewAt: number } | undefined;
  let asking: Promise<string> | undefined;
  let askAgainAt = 0;
  let closing = false;
  const removals = new Map<string, { stop: AbortController; done: Promise<void> }>();

  async function askToken(): Promise<string> {
    try {
      const response = await fetch(tokenUrl, {
        method: "POST",
        redirect: "error",
        body: new URLSearchParams({ grant_type: "client_credentials", client_id: clientId, client_secret: clientSecret }),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) {
        await discard(response);
        throw new BadStatus(response.status);
      }
      const { access_token: value, expires_in: seconds } = tokenAnswer.parse(await response.json());
      held = { value, renewAt: now() + seconds * 1000 - RENEW_EARLY_MS };
      return value;
    } catch (err) {
      askAgainAt = now() + tokenPauseMs;
      logger?.warn({ step: "token", reason: reasonOf(err) }, "proximity call failed");
      throw new SpaceFault("space-unavailable");
    } finally {
      asking = undefined;
    }
  }

  /** The held token, or a new one. Calls that come together share one request. */
  function accessToken(): Promise<string> {
    if (held && now() < held.renewAt) return Promise.resolve(held.value);
    if (asking === undefined && now() < askAgainAt) return Promise.reject(new SpaceFault("space-unavailable"));
    return (asking ??= askToken());
  }

  /** Calls the service. A refused token may be older than a key change, so one new token gets a try. */
  async function call(method: string, path: string, signal: AbortSignal, body?: unknown): Promise<Response> {
    const send = async (token: string): Promise<Response> =>
      fetch(`${url}/api/v1/spaces/${path}`, {
        method,
        redirect: "error",
        headers: { Authorization: `Bearer ${token}`, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        signal,
      });
    const token = await until(signal, accessToken());
    const response = await send(token);
    if (response.status !== 401) return response;
    await discard(response);
    if (held?.value === token) held = undefined;
    return send(await until(signal, accessToken()));
  }

  async function tryRemoval(space: string, userId: string): Promise<boolean> {
    try {
      const path = `${encodeURIComponent(space)}/people/${encodeURIComponent(userId)}`;
      const response = await call("DELETE", path, AbortSignal.timeout(timeoutMs));
      await discard(response);
      if (!response.ok) throw new BadStatus(response.status);
      return true;
    } catch (err) {
      // A failed token request logged its own reason.
      if (!(err instanceof SpaceFault)) logger?.warn({ step: "removal", reason: reasonOf(err) }, "proximity call failed");
      return false;
    }
  }

  async function removeInTurn(space: string, userId: string, isMember: () => Promise<boolean>, stop: AbortSignal): Promise<void> {
    const lateAt = now() + LATE_MS;
    let late = false;
    // It never gives up, because the person could stay in voice for as long as they are signed in.
    for (let wait = firstMs; !(await tryRemoval(space, userId)); wait = Math.min(wait * 2, mostMs)) {
      if (closing) {
        logger?.error({ space, userId }, "space removal lost at stop");
        return;
      }
      if (!late && now() >= lateAt) {
        late = true;
        logger?.error({ space, userId }, "space removal still open");
      }
      await delay(wait, undefined, { signal: stop, ref: false }).catch(() => undefined);
      if (closing) continue;
      if (stop.aborted) return;
      // Someone who came back keeps their voice. A failed check says nothing, so the removal goes on.
      if (await isMember().catch(() => false)) return;
    }
  }

  return {
    async ticket(space, userId) {
      try {
        const signal = AbortSignal.timeout(timeoutMs);
        const response = await call("POST", `${encodeURIComponent(space)}/tickets`, signal, { userId });
        if (response.status !== 201) {
          await discard(response);
          throw response.status === 429 ? new SpaceFault("rate-limited") : new BadStatus(response.status);
        }
        return ticketAnswer.parse(await response.json());
      } catch (err) {
        if (err instanceof SpaceFault) throw err;
        logger?.warn({ step: "ticket", reason: reasonOf(err) }, "proximity call failed");
        throw new SpaceFault("space-unavailable");
      }
    },
    remove(space, userId, isMember) {
      if (!PERSON_ID.test(userId)) return;
      const key = JSON.stringify([space, userId]);
      if (!removals.has(key) && removals.size >= maxRemovals) {
        logger?.error({ open: removals.size }, "too many open space removals");
        void tryRemoval(space, userId);
        return;
      }
      // A second removal starts afresh. The first one may have reached the service before the person came back.
      removals.get(key)?.stop.abort();
      const stop = new AbortController();
      const done = removeInTurn(space, userId, isMember, stop.signal).finally(() => {
        if (removals.get(key)?.stop === stop) removals.delete(key);
      });
      removals.set(key, { stop, done });
    },
    async close() {
      closing = true;
      const open = [...removals.values()];
      // This ends their waits, and each one then tries once more.
      for (const { stop } of open) stop.abort();
      await Promise.all(open.map(({ done }) => done));
    },
  };
}
