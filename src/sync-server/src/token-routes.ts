import type { IncomingMessage, ServerResponse } from "node:http";
import type { Logger } from "pino";
import {
  isAgentToken,
  newTokenRecord,
  signAgentToken,
  tokenRequest,
  type AgentTokenRecord,
} from "./agent-tokens.ts";
import type { TokenCheck } from "./auth.ts";
import type { AgentTokenStore } from "./token-store.ts";

const BASE_PATH = "/api/v1/agent-tokens";
const ID_PATH = /^\/api\/v1\/agent-tokens\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;
export const MAX_BODY_BYTES = 4096;
export const MAX_LIVE_TOKENS = 50;

export interface TokenRouteOptions {
  /** Without a secret, agent tokens are off and every route answers 503. */
  secret: string | undefined;
  store: AgentTokenStore;
  checkPerson: TokenCheck;
  allowedOrigins: ReadonlySet<string>;
  logger: Logger;
  /** Runs after a revoke, so the server can close the token's open connections. */
  onRevoke(tokenId: string): void;
}

// Node strips types without transforms, so the class uses no constructor parameter properties.
class RouteError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

function send(response: ServerResponse, status: number, body?: unknown): void {
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (body === undefined) {
    response.writeHead(status, headers);
    response.end();
    return;
  }
  response.writeHead(status, { ...headers, "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}

function view(record: AgentTokenRecord) {
  return {
    id: record.id,
    name: record.name,
    boards: record.boards,
    access: record.access,
    createdAt: record.createdAt.toISOString(),
    expiresAt: record.expiresAt.toISOString(),
    revokedAt: record.revokedAt?.toISOString() ?? null,
  };
}

function bearer(request: IncomingMessage): string | undefined {
  const match = /^Bearer ([^\s]+)$/.exec(request.headers.authorization ?? "");
  return match?.[1];
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  if (!/^application\/json(;|$)/.test(request.headers["content-type"] ?? "")) {
    throw new RouteError(415, "unsupported-media-type");
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new RouteError(413, "body-too-large");
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new RouteError(400, "invalid-request");
  }
}

/** Serves `/api/v1/agent-tokens` (ADR-0022). Returns false for any other path. */
export async function handleTokenRoute(
  request: IncomingMessage,
  response: ServerResponse,
  options: TokenRouteOptions,
): Promise<boolean> {
  const path = (request.url ?? "").split("?")[0] ?? "";
  const idMatch = ID_PATH.exec(path);
  if (path !== BASE_PATH && !idMatch && !path.startsWith(`${BASE_PATH}/`)) return false;
  try {
    const origin = request.headers.origin;
    if (origin !== undefined && !options.allowedOrigins.has(origin)) throw new RouteError(403, "origin-not-allowed");
    if (!options.secret) throw new RouteError(503, "agent-tokens-off");
    const token = bearer(request);
    // An agent token can't manage tokens. Only a person can.
    if (isAgentToken(token)) throw new RouteError(401, "unauthorised");
    const person = await options.checkPerson(token).catch(() => {
      throw new RouteError(401, "unauthorised");
    });

    if (path === BASE_PATH && request.method === "GET") {
      send(response, 200, { tokens: (await options.store.list(person.userId)).map(view) });
    } else if (path === BASE_PATH && request.method === "POST") {
      const parsed = tokenRequest.safeParse(await readJson(request));
      if (!parsed.success) throw new RouteError(400, "invalid-request");
      if ((await options.store.countLive(person.userId)) >= MAX_LIVE_TOKENS) throw new RouteError(409, "too-many-tokens");
      const record = newTokenRecord(person.userId, parsed.data);
      await options.store.create(record);
      options.logger.info({ userId: person.userId, tokenId: record.id }, "agent token issued");
      send(response, 201, { ...view(record), token: await signAgentToken(options.secret, record) });
    } else if (path.startsWith(`${BASE_PATH}/`) && request.method === "DELETE") {
      const id = idMatch?.[1];
      if (!id || !(await options.store.revoke(person.userId, id))) throw new RouteError(404, "not-found");
      options.logger.info({ userId: person.userId, tokenId: id }, "agent token revoked");
      options.onRevoke(id);
      send(response, 204);
    } else if (path === BASE_PATH || request.method === "DELETE") {
      throw new RouteError(405, "method-not-allowed");
    } else {
      throw new RouteError(404, "not-found");
    }
  } catch (err) {
    if (err instanceof RouteError) {
      send(response, err.status, { error: err.code });
    } else {
      options.logger.error({ err }, "agent token route failed");
      send(response, 500, { error: "internal" });
    }
  }
  return true;
}
