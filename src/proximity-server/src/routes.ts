import type { IncomingMessage, ServerResponse } from "node:http";
import type { Logger } from "pino";
import { CONTRACT_VERSION, parsePoint } from "proximity-model";
import { z } from "zod";
import { cleanName, USER_ID } from "./auth.ts";
import { allowMethods, bearer, decodePart, faultOf, invalidRequest, notFound, readBody, readJson, send, targetOf } from "./http.ts";
import { Refusal, type App, type Audio, type Spaces, type Tickets, type TokenCheck } from "./types.ts";

const MAX_BODY_BYTES = 16 * 1024;
const MAX_WEBHOOK_BYTES = 64 * 1024;
const MINUTE_MS = 60_000;
const DEFAULT_MESSAGES = 50;

const SPACE_NAME = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;

const userId = z.string().regex(USER_ID);
const ticketBody = z.strictObject({ userId });
const messageBody = z.strictObject({
  agent: z.strictObject({ id: userId, name: z.string().transform(cleanName).pipe(z.string().min(1)) }),
  text: z.string(),
  position: z.unknown().transform((value, context) => {
    const point = parsePoint(value);
    if (point === undefined) context.addIssue("not a point");
    return point ?? z.NEVER;
  }),
});
const messageQuery = z.object({
  after: userId.optional(),
  limit: z.string().regex(/^\d{1,3}$/).transform(Number).pipe(z.number().min(1).max(200)).default(DEFAULT_MESSAGES),
});

export interface RouteOptions {
  /** The origins of every app. */
  origins: ReadonlySet<string>;
  checkToken: TokenCheck;
  spaces: Spaces;
  tickets: Tickets;
  audio?: Audio;
  logger: Logger;
  /** The most calls of one backend in a minute. Removals count apart up to this number, and tickets up to twice as many. */
  backendPerMinute?: number;
  now?: () => number;
}

function parsed<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) throw invalidRequest();
  return result.data;
}

/** Reads the name of a space from a path, or gives `undefined` for a bad one. */
export function spaceName(part: string): string | undefined {
  const name = decodePart(part);
  return name !== undefined && SPACE_NAME.test(name) ? name : undefined;
}

/** Counts calls per app in windows of one minute. It holds one entry per app, so it can't grow. */
function createCallCap(limit: number, now: () => number): (app: App) => void {
  const windows = new Map<string, { start: number; calls: number }>();
  return (app) => {
    const time = now();
    let window = windows.get(app.id);
    if (window === undefined || time - window.start >= MINUTE_MS) {
      window = { start: time, calls: 0 };
      windows.set(app.id, window);
    }
    window.calls += 1;
    if (window.calls > limit) throw new Refusal(429, "rate-limited");
  };
}

/** Builds the handler of every HTTP route in the contract (ADR-0102). */
export function createRoutes(options: RouteOptions): (request: IncomingMessage, response: ServerResponse) => Promise<void> {
  const { origins, checkToken, spaces, tickets, audio, logger, backendPerMinute = 600, now = Date.now } = options;
  const countCall = createCallCap(backendPerMinute, now);
  // Every join takes a ticket, so a few busy people must not stop the tickets of everyone else.
  const countTicket = createCallCap(2 * backendPerMinute, now);
  // Other traffic can use up its budget, and a removal can't wait for the next minute.
  const countRemoval = createCallCap(backendPerMinute, now);

  function health(request: IncomingMessage, response: ServerResponse): void {
    allowMethods(request, response, ["GET", "HEAD"]);
    response.writeHead(200, { "Content-Type": "text/plain", "Cache-Control": "no-store" });
    response.end("ok");
  }

  /** The one route that a page calls, so the one with CORS headers. */
  async function me(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const { origin } = request.headers;
    response.setHeader("Vary", "Origin");
    if (origin !== undefined) {
      if (!origins.has(origin)) throw new Refusal(403, "origin-not-allowed");
      response.setHeader("Access-Control-Allow-Origin", origin);
    }
    if (origin !== undefined && request.method === "OPTIONS") {
      response.setHeader("Access-Control-Allow-Methods", "GET");
      response.setHeader("Access-Control-Allow-Headers", "authorization");
      response.setHeader("Access-Control-Max-Age", "600");
      send(response, 204);
      return;
    }
    allowMethods(request, response, origin === undefined ? ["GET"] : ["GET", "OPTIONS"]);
    const { app, role, userId: id, name } = await checkToken(bearer(request));
    if (origin !== undefined && !app.origins.includes(origin)) throw new Refusal(403, "origin-not-allowed");
    send(response, 200, { userId: id, name, app: app.id, role, contract: CONTRACT_VERSION });
  }

  async function webhook(request: IncomingMessage, response: ServerResponse, voice: Audio): Promise<void> {
    allowMethods(request, response, ["POST"]);
    // The signature covers the exact bytes, so the body stays unparsed.
    const newcomer = await voice.joined(await readBody(request, MAX_WEBHOOK_BYTES), request.headers.authorization);
    // A peer that left before LiveKit let it in still holds a token, so this second guard removes it.
    if (newcomer && !spaces.inVoice(newcomer.appId, newcomer.space, newcomer.peerId)) {
      await voice.removeById(newcomer.appId, newcomer.space, newcomer.peerId);
    }
    send(response, 200);
  }

  /** Checks the token and the rate, then the name of the space, before a route reads a body. */
  async function backendCall(request: IncomingMessage, part: string, count = countCall): Promise<{ app: App; space: string }> {
    const { app, role } = await checkToken(bearer(request));
    if (role !== "backend") throw new Refusal(403, "backend-only");
    count(app);
    const space = spaceName(part);
    if (space === undefined) throw invalidRequest();
    return { app, space };
  }

  async function issueTicket(request: IncomingMessage, response: ServerResponse, part: string): Promise<void> {
    allowMethods(request, response, ["POST"]);
    const { app, space } = await backendCall(request, part, countTicket);
    const body = parsed(ticketBody, await readJson(request, MAX_BODY_BYTES));
    send(response, 201, tickets.issue(app, space, body.userId));
  }

  async function listPeople(request: IncomingMessage, response: ServerResponse, part: string): Promise<void> {
    allowMethods(request, response, ["GET"]);
    const { app, space } = await backendCall(request, part);
    send(response, 200, { people: spaces.people(app, space) });
  }

  async function removePerson(request: IncomingMessage, response: ServerResponse, part: string, person: string): Promise<void> {
    allowMethods(request, response, ["DELETE"]);
    const { app, space } = await backendCall(request, part, countRemoval);
    const id = parsed(userId, decodePart(person));
    // The tickets go first, so the page can't come back with one when its socket closes.
    tickets.void(app, space, id);
    spaces.remove(app, space, id);
    send(response, 204);
  }

  async function messages(request: IncomingMessage, response: ServerResponse, part: string, query: URLSearchParams): Promise<void> {
    allowMethods(request, response, ["GET", "POST"]);
    const { app, space } = await backendCall(request, part);
    if (request.method === "GET") {
      // Two values of one field are a mistake, so neither wins.
      if (query.getAll("after").length > 1 || query.getAll("limit").length > 1) throw invalidRequest();
      send(response, 200, { messages: spaces.messages(app, space, parsed(messageQuery, Object.fromEntries(query))) });
      return;
    }
    const { agent, text, position } = parsed(messageBody, await readJson(request, MAX_BODY_BYTES));
    send(response, 201, spaces.post(app, space, { kind: "agent", ...agent }, text, position));
  }

  async function route(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const { path, query } = targetOf(request);
    if (path === "/healthz") return health(request, response);
    if (path === "/api/v1/me") return me(request, response);
    if (path === "/api/v1/livekit/webhook" && audio) return webhook(request, response, audio);
    const [, space, kind, person] = /^\/api\/v1\/spaces\/([^/]*)\/([a-z]+)(?:\/([^/]*))?$/.exec(path) ?? [];
    if (space === undefined) throw notFound();
    if (kind === "people") return person === undefined ? listPeople(request, response, space) : removePerson(request, response, space, person);
    if (person !== undefined) throw notFound();
    if (kind === "tickets") return issueTicket(request, response, space);
    if (kind === "messages") return messages(request, response, space, query);
    throw notFound();
  }

  return async (request, response) => {
    try {
      await route(request, response);
    } catch (err) {
      if (err instanceof Refusal) return send(response, err.status, { error: err.code });
      logger.error({ method: request.method, fault: faultOf(err) }, "request failed");
      send(response, 500, { error: "internal-error" });
    }
  };
}
