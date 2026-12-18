import { createHmac } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Logger } from "pino";
import { isAgentToken } from "./agent-tokens.ts";
import type { TokenCheck } from "./auth.ts";
import { bearer, pathOf, refuseCheck, RouteError, send, sendError } from "./http.ts";

const PATH = "/api/v1/turn-credentials";
const PREFLIGHT_HEADERS = {
  "Access-Control-Allow-Methods": "GET",
  "Access-Control-Allow-Headers": "authorization",
  "Access-Control-Max-Age": "600",
  "Cache-Control": "no-store",
};

/** The shared coturn secret, the relay URLs, and the credential lifetime (ADR-0069). */
export interface TurnSettings {
  secret: string;
  urls: string[];
  ttlSeconds: number;
}

export interface TurnCredential {
  username: string;
  credential: string;
  expiresAt: string;
}

/** Mints a coturn `use-auth-secret` credential: the base64 HMAC-SHA1 of `{expiry}:{userId}`. */
export function mintTurnCredential(turn: TurnSettings, userId: string, now = new Date()): TurnCredential {
  const expiry = Math.floor(now.getTime() / 1000) + turn.ttlSeconds;
  const username = `${expiry}:${userId}`;
  const credential = createHmac("sha1", turn.secret).update(username).digest("base64");
  return { username, credential, expiresAt: new Date(expiry * 1000).toISOString() };
}

export interface TurnRouteOptions {
  /** Without TURN settings, the route answers 503 and the page keeps its static servers. */
  turn: TurnSettings | undefined;
  checkPerson: TokenCheck;
  allowedOrigins: ReadonlySet<string>;
  logger: Logger;
}

/** Serves `/api/v1/turn-credentials` (ADR-0069). Returns false for any other path. */
export async function handleTurnRoute(request: IncomingMessage, response: ServerResponse, options: TurnRouteOptions): Promise<boolean> {
  if (pathOf(request) !== PATH) return false;
  try {
    const origin = request.headers.origin;
    if (origin !== undefined && !options.allowedOrigins.has(origin)) throw new RouteError(403, "origin-not-allowed");
    if (origin !== undefined) {
      response.setHeader("Access-Control-Allow-Origin", origin);
      response.setHeader("Vary", "Origin");
    }
    if (request.method === "OPTIONS") {
      response.writeHead(204, PREFLIGHT_HEADERS);
      response.end();
      return true;
    }
    if (request.method !== "GET") throw new RouteError(405, "method-not-allowed");
    if (!options.turn) throw new RouteError(503, "turn-off");
    const token = bearer(request);
    // Voice belongs to people. An agent token can't open a relay.
    if (isAgentToken(token)) throw new RouteError(401, "unauthorised");
    const person = await options.checkPerson(token).catch(refuseCheck);
    const minted = mintTurnCredential(options.turn, person.userId);
    send(response, 200, {
      iceServers: [{ urls: options.turn.urls, username: minted.username, credential: minted.credential }],
      expiresAt: minted.expiresAt,
    });
  } catch (err) {
    if (err instanceof RouteError) {
      sendError(response, err);
    } else {
      options.logger.error({ err }, "turn credential route failed");
      send(response, 500, { error: "internal" });
    }
  }
  return true;
}
