import type { IncomingMessage, ServerResponse } from "node:http";
import { allowPage, bearer, pathOf, readJson, refuseCheck, RouteError, send, sendError, sendPreflight } from "./http.ts";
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
const ID_PATH = /^\/api\/v1\/agent-tokens\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
export const MAX_BODY_BYTES = 4096;
export const MAX_LIVE_TOKENS = 50;

export interface TokenRouteOptions {
  /** Without a secret, agent tokens are off and every route answers 503. */
  secret: string | undefined;
  store: AgentTokenStore;
  checkPerson: TokenCheck;
  allowedOrigins: ReadonlySet<string>;
  logger: Logger;
  /** Throws when the person is not a member of every board (ADR-0093). */
  checkBoards(userId: string, boards: readonly string[]): Promise<void>;
  /** Runs after a revoke, so the server can close the token's open connections. */
  onRevoke(tokenId: string): void;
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

/** Serves `/api/v1/agent-tokens` (ADR-0022). Returns false for any other path. */
export async function handleTokenRoute(
  request: IncomingMessage,
  response: ServerResponse,
  options: TokenRouteOptions,
): Promise<boolean> {
  const path = pathOf(request);
  const idMatch = ID_PATH.exec(path);
  if (path !== BASE_PATH && !idMatch && !path.startsWith(`${BASE_PATH}/`)) return false;
  try {
    // The board page lives on another origin (ADR-0061).
    allowPage(request, response, options.allowedOrigins);
    if (request.method === "OPTIONS" && (path === BASE_PATH || idMatch)) {
      sendPreflight(response);
      return true;
    }
    if (!options.secret) throw new RouteError(503, "agent-tokens-off");
    const token = bearer(request);
    // An agent token can't manage tokens. Only a person can.
    if (isAgentToken(token)) throw new RouteError(401, "unauthorised");
    const person = await options.checkPerson(token).catch(refuseCheck);

    if (path === BASE_PATH && request.method === "GET") {
      send(response, 200, { tokens: (await options.store.list(person.userId)).map(view) });
    } else if (path === BASE_PATH && request.method === "POST") {
      const parsed = tokenRequest.safeParse(await readJson(request, MAX_BODY_BYTES));
      if (!parsed.success) throw new RouteError(400, "invalid-request");
      await options.checkBoards(person.userId, parsed.data.boards).catch(refuseCheck);
      const record = newTokenRecord(person.userId, parsed.data);
      if (!(await options.store.createUnderCap(record, MAX_LIVE_TOKENS))) throw new RouteError(409, "too-many-tokens");
      options.logger.info({ userId: person.userId, tokenId: record.id }, "agent token issued");
      send(response, 201, { ...view(record), token: await signAgentToken(options.secret, record) });
    } else if (path.startsWith(`${BASE_PATH}/`) && request.method === "DELETE") {
      // Stored ids are lowercase, and a UUID ignores case (ADR-0042).
      const id = idMatch?.[1]?.toLowerCase();
      if (!id || !(await options.store.revoke(person.userId, id))) throw new RouteError(404, "not-found");
      options.logger.info({ userId: person.userId, tokenId: id }, "agent token revoked");
      options.onRevoke(id);
      send(response, 204);
    } else if (path === BASE_PATH || idMatch || request.method === "DELETE") {
      throw new RouteError(405, "method-not-allowed");
    } else {
      throw new RouteError(404, "not-found");
    }
  } catch (err) {
    if (err instanceof RouteError) {
      sendError(response, err);
    } else {
      options.logger.error({ err }, "agent token route failed");
      send(response, 500, { error: "internal" });
    }
  }
  return true;
}
