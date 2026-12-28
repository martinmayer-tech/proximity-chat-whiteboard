import { once } from "node:events";
import type { AddressInfo } from "node:net";
import pino from "pino";
import type { Person, Point } from "proximity-model";
import { afterEach } from "vitest";
import { WebSocketServer, type WebSocket } from "ws";
import { createLive, type Live, type LiveOptions } from "../src/live.ts";
import { createSpaces, type LiveSpaces, type SpacesOptions } from "../src/spaces.ts";
import { Refusal, type App, type Audio, type Caller } from "../src/types.ts";
import { connectLive, type LiveClient } from "./live-client.ts";

export const ORIGIN = "http://localhost:5173";

export function makeApp(changes: Partial<App> = {}): App {
  return {
    id: "game",
    clientId: "game-web",
    origins: [ORIGIN],
    entry: "open",
    distances: { reference: 1, fadeStart: 5, silence: 10, close: 12 },
    nearest: 20,
    maxPeople: 100,
    maxVoice: 50,
    messages: { keep: 200, hours: 24, maxLength: 500, perWindow: 10, windowSeconds: 10 },
    ...changes,
  };
}

export const tick = (ms = 0) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function until(check: () => boolean, ms = 3000): Promise<void> {
  const start = performance.now();
  while (!check()) {
    if (performance.now() - start > ms) throw new Error("the condition never held");
    await tick(2);
  }
}

/** A promise that the test settles. */
export function gate<T = void>() {
  let open!: (value: T) => void;
  let fail!: (error: Error) => void;
  const promise = new Promise<T>((resolve, reject) => {
    open = resolve;
    fail = reject;
  });
  return { promise, open, fail };
}

/** Records each call as `token {peerId}` or `remove {peerId}`. */
export function fakeAudio(changes: Partial<Audio> = {}): Audio & { calls: string[] } {
  const calls: string[] = [];
  let count = 0;
  return {
    calls,
    url: "ws://audio.test",
    joined: () => Promise.resolve(undefined),
    removeById: () => Promise.resolve(),
    ...changes,
    token(app, space, peerId) {
      calls.push(`token ${peerId}`);
      return changes.token?.(app, space, peerId) ?? Promise.resolve(`${app.id}/${space}/${peerId}/${(count += 1)}`);
    },
    remove(app, space, peerId) {
      calls.push(`remove ${peerId}`);
      return changes.remove?.(app, space, peerId) ?? Promise.resolve();
    },
  };
}

/** One-time tickets, spelled `{app}/{space}/{user}/{n}`. */
export function fakeTickets() {
  const open = new Set<string>();
  let count = 0;
  const prefix = (app: App, space: string, userId: string) => `${app.id}/${space}/${userId}/`;
  return {
    open,
    issue(app: App, space: string, userId: string) {
      const ticket = `${prefix(app, space, userId)}${(count += 1)}`;
      open.add(ticket);
      return { ticket, expiresAt: "" };
    },
    take: (app: App, space: string, userId: string, ticket: string) => open.delete(ticket) && ticket.startsWith(prefix(app, space, userId)),
    void(app: App, space: string, userId: string) {
      for (const ticket of open) if (ticket.startsWith(prefix(app, space, userId))) open.delete(ticket);
    },
  };
}

type Settings = Partial<Omit<LiveOptions, "spaces" | "logger">> & Partial<Omit<SpacesOptions, "logger">> & { app?: App };

export interface Harness {
  app: App;
  tickets: ReturnType<typeof fakeTickets>;
  spaces: LiveSpaces;
  live: Live;
  /** The parsed log lines. */
  logs: Record<string, unknown>[];
  logText: () => string;
  /** The service's end of each socket, in the order of the upgrades. */
  serverSockets: WebSocket[];
  /** Adds a token. `userId` is the token's text unless the caller names one. */
  allow: (accessToken: string, changes?: Partial<Caller>) => void;
  connect: (space?: string, options?: { origin?: string; autoPong?: boolean }) => Promise<LiveClient>;
  /** Connects, joins, and reads the welcome. */
  enter: (user: string, options?: { space?: string; position?: Point; ticket?: string }) => Promise<LiveClient & { me: Person }>;
}

const stops: (() => Promise<void>)[] = [];
afterEach(async () => {
  for (const stop of stops.splice(0)) await stop();
});

/** Runs the live part on a real socket server at a free port. Every fake token is the user's id. */
export async function startLive(settings: Settings = {}): Promise<Harness> {
  const app = settings.app ?? makeApp();
  const lines: string[] = [];
  const logger = pino({ level: "info" }, { write: (line: string) => void lines.push(line) });
  const tickets = fakeTickets();
  const callers = new Map<string, Caller>();
  const caller = (userId: string): Caller => ({ app, role: "person", userId, name: `Name of ${userId}`, expiresAt: Date.now() + 3_600_000 });
  const spaces = createSpaces({ tickets, retryMs: 2, regrantMs: 0, ...settings, logger });
  const live = createLive({
    checkToken: (token) => {
      if (!token || token.startsWith("bad")) return Promise.reject(new Refusal(401, "unauthorised"));
      return Promise.resolve(callers.get(token) ?? caller(token));
    },
    closeGraceMs: 200,
    ...settings,
    spaces,
    logger,
  });
  const server = new WebSocketServer({ port: 0, host: "127.0.0.1" });
  const serverSockets: WebSocket[] = [];
  server.on("connection", (socket, request) => {
    serverSockets.push(socket);
    live.accept(socket, decodeURIComponent((request.url ?? "/").slice(1)), request.headers.origin);
  });
  await once(server, "listening");
  stops.push(async () => {
    await live.close();
    await new Promise((resolve) => server.close(resolve));
  });
  const port = (server.address() as AddressInfo).port;
  const connect: Harness["connect"] = (space = "hall", options = {}) => connectLive(`ws://127.0.0.1:${port}/${space}`, options);
  return {
    app,
    tickets,
    spaces,
    live,
    get logs() {
      return lines.map((line) => JSON.parse(line) as Record<string, unknown>);
    },
    logText: () => lines.join(""),
    serverSockets,
    allow: (accessToken, changes = {}) => void callers.set(accessToken, { ...caller(accessToken), ...changes }),
    connect,
    async enter(user, { space, position, ticket } = {}) {
      const client = await connect(space);
      client.send({ type: "join", accessToken: user, position, ticket });
      const welcome = await client.next("welcome");
      const me = welcome.people.find(({ peerId }) => peerId === welcome.peerId);
      if (!me) throw new Error("the welcome lacks its own person");
      return { ...client, me };
    },
  };
}
