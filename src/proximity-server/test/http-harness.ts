import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import type { WebSocket } from "ws";
import WebSocketClient from "ws";
import pino, { type Logger } from "pino";
import type { Author, Person, Point, SpaceMessage } from "proximity-model";
import { parseApps } from "../src/apps.ts";
import { createTokenCheck } from "../src/auth.ts";
import { createProximityServer, type ProximityServerOptions } from "../src/server.ts";
import { createTickets } from "../src/tickets.ts";
import type { App, Spaces } from "../src/types.ts";
import { startIssuer, type Issuer } from "./issuer.ts";

export const BOARD_ORIGIN = "http://board.test";
export const OPEN_ORIGIN = "http://open.test";
const distances = { reference: 300, fadeStart: 1500, silence: 2000, close: 2400 };

/** One app with tickets, and one open app with its own origin and backend. */
export const APPS_JSON = {
  apps: {
    board: { clientId: "board-web", backendClientId: "board-backend", origins: [BOARD_ORIGIN], distances },
    lobby: { clientId: "lobby-web", backendClientId: "lobby-backend", origins: [OPEN_ORIGIN], entry: "open", distances },
  },
};

/** Stands in for the live spaces, and records what the routes ask of them. */
export class FakeSpaces implements Spaces {
  readonly calls: unknown[][] = [];
  readonly voices = new Set<string>();
  everyone: Person[] = [];
  history: SpaceMessage[] = [];
  failure: Error | undefined;
  people(app: App, space: string): Person[] {
    this.calls.push(["people", app.id, space]);
    if (this.failure) throw this.failure;
    return this.everyone;
  }
  messages(app: App, space: string, options: { after?: string; limit: number }): SpaceMessage[] {
    this.calls.push(["messages", app.id, space, options]);
    return this.history;
  }
  post(app: App, space: string, from: Author, text: string, position: Point): SpaceMessage {
    this.calls.push(["post", app.id, space, from, text, position]);
    if (this.failure) throw this.failure;
    return { id: "m1", at: "2026-01-01T00:00:00.000Z", from, text, position };
  }
  remove(app: App, space: string, userId: string): void {
    this.calls.push(["remove", app.id, space, userId]);
  }
  inVoice(appId: string, space: string, peerId: string): boolean {
    return this.voices.has(`${appId}/${space}/${peerId}`);
  }
}

/** Stands in for the live part, and keeps the sockets that the server hands over. */
export class FakeLive {
  readonly accepted: { socket: WebSocket; space: string; origin: string | undefined }[] = [];
  closed = 0;
  accept(socket: WebSocket, space: string, origin: string | undefined): void {
    this.accepted.push({ socket, space, origin });
  }
  async close(): Promise<void> {
    this.closed += 1;
    const open = this.accepted.filter(({ socket }) => socket.readyState === socket.OPEN);
    const ended = open.map(({ socket }) => new Promise((resolve) => socket.once("close", resolve)));
    for (const { socket } of open) socket.close(1012);
    await Promise.race([Promise.all(ended), wait(100)]);
  }
}

export interface Harness {
  issuer: Issuer;
  apps: App[];
  board: App;
  lobby: App;
  spaces: FakeSpaces;
  live: FakeLive;
  tickets: ReturnType<typeof createTickets>;
  server: ReturnType<typeof createProximityServer>;
  /** Every log line so far. */
  logs: string[];
  /** Calls a route and reads the JSON answer. */
  call(method: string, path: string, options?: CallOptions): Promise<Answer>;
  close(): Promise<void>;
}

export interface CallOptions {
  token?: string;
  headers?: Record<string, string>;
  /** An object goes out as JSON, and text goes out as it is. */
  body?: unknown;
}

export interface Answer {
  status: number;
  body: unknown;
  headers: Headers;
}

export function recordingLogger(logs: string[]): Logger {
  return pino({ level: "trace" }, { write: (line: string) => void logs.push(line) });
}

export async function startHarness(overrides: Partial<ProximityServerOptions> = {}): Promise<Harness> {
  const issuer = await startIssuer();
  const apps = parseApps(JSON.stringify(APPS_JSON));
  const [board, lobby] = apps as [App, App];
  const spaces = new FakeSpaces();
  const live = new FakeLive();
  const tickets = createTickets();
  const logs: string[] = [];
  const server = createProximityServer({
    port: 0,
    host: "127.0.0.1",
    apps,
    checkToken: createTokenCheck(issuer.settings, apps),
    spaces,
    live,
    tickets,
    logger: recordingLogger(logs),
    ...overrides,
  });
  await server.listen();
  return {
    issuer,
    apps,
    board,
    lobby,
    spaces,
    live,
    tickets,
    server,
    logs,
    call: async (method, path, { token, headers = {}, body } = {}) => {
      const response = await fetch(`http://127.0.0.1:${server.port}${path}`, {
        method,
        headers: {
          ...(token === undefined ? {} : { Authorization: `Bearer ${token}` }),
          ...(body === undefined ? {} : { "Content-Type": "application/json" }),
          ...headers,
        },
        ...(body === undefined ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }),
      });
      const text = await response.text();
      const json = response.headers.get("content-type") === "application/json";
      return { status: response.status, body: json ? JSON.parse(text) : text, headers: response.headers };
    },
    close: async () => {
      await server.close();
      await issuer.close();
    },
  };
}

export interface UpgradeAnswer {
  status: number;
  body: string;
  /** Set when the upgrade opened. */
  socket?: WebSocketClient;
}

/** Asks for an upgrade. Gives the HTTP answer, or 101 and the open socket. */
export function upgrade(port: number, path: string, headers: Record<string, string> = {}, localAddress = "127.0.0.1"): Promise<UpgradeAnswer> {
  return new Promise((resolve) => {
    const socket = new WebSocketClient(`ws://127.0.0.1:${port}${path}`, { headers, localAddress });
    socket.on("error", () => undefined);
    socket.once("open", () => resolve({ status: 101, body: "", socket }));
    socket.once("unexpected-response", (_request, response) => {
      let body = "";
      response.on("data", (chunk: Buffer) => (body += String(chunk)));
      response.on("end", () => resolve({ status: response.statusCode ?? 0, body }));
    });
  });
}

export function closeCode(socket: WebSocketClient): Promise<number> {
  return new Promise((resolve) => socket.once("close", (code) => resolve(code)));
}

/** A value that no error text or log may repeat. */
export const marker = (): string => `marker-${randomUUID()}`;
