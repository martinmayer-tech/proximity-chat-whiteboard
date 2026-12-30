import { CLOSE_CODES, type ClientFrame, type Point, type ServerFrame } from "proximity-model";
import { ChatError, type ChatErrorCode } from "./errors.ts";
import { isForeignWelcome, parseServerFrame } from "./frames.ts";
import { backoff } from "./timing.ts";
import { lifeLeft } from "./token.ts";

type Welcome = Extract<ServerFrame, { type: "welcome" }>;
/** The frames that the rest of the SDK reads. */
export type SpaceFrame = Exclude<ServerFrame, { type: "welcome" | "pong" }>;

/** A first join gives up after this many failed tries, so a wrong address shows up as an error. */
const FIRST_JOIN_TRIES = 5;
/** The service answers a join within 10 seconds. A silent one gets a fresh socket. */
const WELCOME_TIMEOUT_MS = 15_000;
/** A connection that lasts this long counts as healthy, so the next drop starts with a short wait. */
const HEALTHY_MS = 5000;
/** The share of a token's remaining life after which the SDK asks for the next one. */
const RENEW_AT = 0.8;
/** After this long with no frame, the SDK asks whether the path still works. */
const QUIET_MS = 15_000;
/** The time for any frame to arrive after a ping. */
const PONG_MS = 10_000;
/** The same after the network returned, when the old path is probably gone. */
const PONG_ONLINE_MS = 3000;
/** A timer this late means that the browser held the page back, and a pong may wait behind the timer. */
const LATE_MS = 1000;
/** The longest delay that `setTimeout` takes. */
const LONGEST_TIMER_MS = 2 ** 31 - 1;

export interface ConnectionOptions {
  address: string;
  accessToken: () => string | Promise<string>;
  ticket?: (() => string | Promise<string>) | undefined;
  position: () => Point | null;
}

export interface ConnectionParts {
  createSocket: (address: string) => WebSocket;
  /** The target of `pagehide`, `pageshow`, and `online`. */
  page: EventTarget;
}

export interface ConnectionEvents {
  welcome(frame: Welcome): void;
  frame(frame: SpaceFrame): void;
  /** The socket went away. `ended` follows if the visit is over, else the SDK joins again on its own. */
  dropped(over: boolean): void;
  /** Something failed, but the SDK keeps trying. */
  problem(error: ChatError): void;
  /** The visit is over. No error means that the page left. */
  ended(error: ChatError | null): void;
}

/** What to do after a close. `once` tries again a single time with fresh credentials. */
type Verdict = { action: "retry" } | { action: "once" | "stop"; code: ChatErrorCode };

/** The close-code table of docs/live-protocol.md in proximity-server (ADR-0102). */
export function verdictFor(code: number, reason: string): Verdict {
  switch (code) {
    case CLOSE_CODES.badFrame:
      return { action: "stop", code: "bad-frame" };
    case CLOSE_CODES.badToken:
      return { action: "once", code: "unauthorised" };
    case CLOSE_CODES.refused:
      if (reason.includes("ticket")) return { action: "once", code: "ticket-refused" };
      if (reason.includes("origin")) return { action: "stop", code: "origin-not-allowed" };
      return { action: "stop", code: reason.includes("app") ? "unknown-app" : "removed" };
    case CLOSE_CODES.spaceFull:
      return { action: "stop", code: "space-full" };
    case CLOSE_CODES.tooMany:
      return { action: "stop", code: "too-many-connections" };
    default:
      return { action: "retry" };
  }
}

async function ask(source: () => string | Promise<string>, code: ChatErrorCode): Promise<string> {
  try {
    return await source();
  } catch (cause) {
    throw new ChatError(code, cause);
  }
}

/** Holds one socket to a space. It joins again after a drop, and renews the token on the open socket. */
export class Connection {
  private readonly options: ConnectionOptions;
  private readonly parts: ConnectionParts;
  private readonly events: ConnectionEvents;
  private socket: WebSocket | null = null;
  /** True from the welcome until the socket goes away. */
  private live = false;
  private everLive = false;
  private over = false;
  private hidden = false;
  /** Counts tries. A newer one makes an older one stop at its next step. */
  private attempt = 0;
  private failures = 0;
  /** The close codes that already had their single extra try. */
  private readonly spent = new Set<ChatErrorCode>();
  private retryTimer: ReturnType<typeof setTimeout> | undefined;
  private welcomeTimer: ReturnType<typeof setTimeout> | undefined;
  private healthyTimer: ReturnType<typeof setTimeout> | undefined;
  private renewTimer: ReturnType<typeof setTimeout> | undefined;
  private quietTimer: ReturnType<typeof setTimeout> | undefined;
  /** The newest token, and when it ends by the clock of this page. */
  private token = { value: "", endsAt: 0 };

  constructor(options: ConnectionOptions, parts: ConnectionParts, events: ConnectionEvents) {
    this.options = options;
    this.parts = parts;
    this.events = events;
  }

  get connected(): boolean {
    return this.live;
  }

  start(): void {
    this.parts.page.addEventListener("pagehide", this.onHide);
    this.parts.page.addEventListener("pageshow", this.onShow);
    this.parts.page.addEventListener("online", this.onOnline);
    void this.join();
  }

  /** False while there is no joined socket. */
  send(frame: ClientFrame): boolean {
    if (!this.live) return false;
    this.socket?.send(JSON.stringify(frame));
    return true;
  }

  /** Ends the visit for good. */
  end(error: ChatError | null): void {
    if (this.over) return;
    this.over = true;
    this.parts.page.removeEventListener("pagehide", this.onHide);
    this.parts.page.removeEventListener("pageshow", this.onShow);
    this.parts.page.removeEventListener("online", this.onOnline);
    this.disconnect();
    this.events.ended(error);
  }

  // A page with an open socket can't enter the back-forward cache in every browser, so the SDK closes it first.
  private readonly onHide = (): void => {
    this.hidden = true;
    this.disconnect();
  };

  private readonly onShow = (): void => {
    if (!this.hidden) return;
    this.hidden = false;
    this.failures = 0;
    void this.join();
  };

  private readonly onOnline = (): void => {
    if (this.live) return this.ping(PONG_ONLINE_MS);
    if (this.retryTimer === undefined) return;
    this.failures = 0;
    void this.join();
  };

  private async join(): Promise<void> {
    if (this.over) return;
    const attempt = ++this.attempt;
    clearTimeout(this.retryTimer);
    this.retryTimer = undefined;
    let accessToken: string;
    let ticket: string | undefined;
    try {
      [accessToken, ticket] = await Promise.all([
        ask(this.options.accessToken, "token-failed"),
        this.options.ticket ? ask(this.options.ticket, "ticket-failed") : undefined,
      ]);
    } catch (error) {
      if (attempt !== this.attempt) return;
      // The first join tells the app at once. Later the page may be offline, so the SDK keeps trying.
      if (!this.everLive) return this.end(error as ChatError);
      this.events.problem(error as ChatError);
      // The app may leave inside its error handler.
      return attempt === this.attempt ? this.retry() : undefined;
    }
    if (attempt !== this.attempt) return;
    this.open(accessToken, ticket);
  }

  private open(accessToken: string, ticket: string | undefined): void {
    let socket: WebSocket;
    try {
      socket = this.parts.createSocket(this.options.address);
    } catch (cause) {
      // The browser refuses an insecure address on a secure page.
      return this.end(new ChatError("invalid-url", cause));
    }
    this.socket = socket;
    this.welcomeTimer = setTimeout(() => this.lose("retry"), WELCOME_TIMEOUT_MS);
    socket.addEventListener("open", () => {
      if (this.socket !== socket) return;
      const position = this.options.position();
      const frame: ClientFrame = { type: "join", accessToken, ...(ticket === undefined ? {} : { ticket }), ...(position ? { position } : {}) };
      socket.send(JSON.stringify(frame));
    });
    socket.addEventListener("message", ({ data }) => {
      if (this.socket !== socket) return;
      if (this.live) this.watch();
      else if (isForeignWelcome(data)) return this.end(new ChatError("contract-mismatch"));
      const frame = parseServerFrame(data);
      if (frame?.type === "welcome") this.welcomed(frame, accessToken);
      else if (frame && frame.type !== "pong" && this.live) this.events.frame(frame);
    });
    socket.addEventListener("close", ({ code, reason }) => {
      if (this.socket !== socket) return;
      const verdict = verdictFor(code, reason);
      if (verdict.action === "retry") return this.lose("retry");
      if (verdict.action === "stop" || this.spent.has(verdict.code)) return this.end(new ChatError(verdict.code));
      this.spent.add(verdict.code);
      this.lose("now");
    });
  }

  private welcomed(frame: Welcome, accessToken: string): void {
    clearTimeout(this.welcomeTimer);
    this.live = true;
    this.everLive = true;
    this.healthyTimer = setTimeout(() => {
      this.failures = 0;
      this.spent.clear();
    }, HEALTHY_MS);
    this.watch();
    this.planRenewal(accessToken);
    this.events.welcome(frame);
  }

  private lose(next: "retry" | "now"): void {
    this.disconnect();
    // The app may leave inside a handler of the drop.
    if (this.over) return;
    if (next === "now") void this.join();
    else this.retry();
  }

  /** Lets go of the socket and every timer. A try that still waits for a token stops too. */
  private disconnect(): void {
    this.attempt++;
    clearTimeout(this.retryTimer);
    this.retryTimer = undefined;
    clearTimeout(this.welcomeTimer);
    clearTimeout(this.healthyTimer);
    clearTimeout(this.renewTimer);
    clearTimeout(this.quietTimer);
    const socket = this.socket;
    this.socket = null;
    socket?.close(1000);
    if (!this.live) return;
    this.live = false;
    this.events.dropped(this.over);
  }

  private retry(): void {
    const wait = backoff(this.failures++);
    if (!this.everLive && this.failures >= FIRST_JOIN_TRIES) return this.end(new ChatError("unreachable"));
    this.retryTimer = setTimeout(() => void this.join(), wait);
  }

  /** Any frame proves that the path works, so each one starts the quiet time again. */
  private watch(): void {
    clearTimeout(this.quietTimer);
    this.quietTimer = setTimeout(() => this.ping(PONG_MS), QUIET_MS);
  }

  /** A browser never tells a page that the path behind an open socket died, so the page asks the service. */
  private ping(limit: number, repeated = false): void {
    clearTimeout(this.quietTimer);
    this.send({ type: "ping" });
    const askedAt = performance.now();
    this.quietTimer = setTimeout(() => {
      const late = performance.now() - askedAt - limit > LATE_MS;
      // Only one repeat, because the timers of a page in the background can always run late.
      if (late && !repeated) this.ping(limit, true);
      else this.lose("retry");
    }, limit);
  }

  /** Each miss leaves 80% of a shorter rest, so the tries get closer together as the end nears. */
  private planRenewal(token: string): void {
    // A token that comes again keeps its end, because its life did not start over.
    if (token !== this.token.value) this.token = { value: token, endsAt: Date.now() + (lifeLeft(token) ?? 0) };
    const remaining = this.token.endsAt - Date.now();
    if (remaining <= 0) return;
    this.renewTimer = setTimeout(() => void this.renew(token), Math.min(LONGEST_TIMER_MS, Math.max(1000, remaining * RENEW_AT)));
  }

  private async renew(token: string): Promise<void> {
    const attempt = this.attempt;
    // A failure needs no report here. If the token runs out, the join that follows reports it.
    const next = await ask(this.options.accessToken, "token-failed").catch(() => token);
    if (attempt !== this.attempt) return;
    if (next !== token) this.send({ type: "token", accessToken: next });
    this.planRenewal(next);
  }
}
