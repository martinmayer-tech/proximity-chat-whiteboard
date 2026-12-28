import type { IncomingMessage, ServerResponse } from "node:http";
import type { Logger } from "pino";
import { isAgentToken } from "./agent-tokens.ts";
import { AuthUnavailable, type TokenCheck } from "./auth.ts";
import { allowPage, bearer, pathOf, refuseCheck, RouteError, send, sendError, sendPreflight } from "./http.ts";
import type { MembershipStore } from "./membership.ts";
import { SpaceFault, type ProximityClient } from "./proximity.ts";

const PATH = /^\/api\/v1\/boards\/([a-z0-9-]{1,64})\/space-ticket$/;

export interface SpaceTicketRouteOptions {
  /** Undefined without the settings of the service. The route then answers 503. */
  proximity: ProximityClient | undefined;
  /** Undefined with auth off. The route then answers 503. */
  members: MembershipStore | undefined;
  checkPerson: TokenCheck;
  allowedOrigins: ReadonlySet<string>;
  /** False for a person past their cap of requests. */
  allowRequest(userId: string): boolean;
  logger: Logger;
}

/** Throws unless the person is a member now. It never claims a board, so only an open page can. */
async function checkMember(members: MembershipStore, documentName: string, userId: string): Promise<void> {
  const role = await members.role(documentName, userId).catch(() => refuseCheck(new AuthUnavailable()));
  if (role === null) throw new RouteError(403, "not-a-member");
}

/** Serves the ticket for the space of a board to its members (ADR-0103). Returns false for any other path. */
export async function handleSpaceTicketRoute(request: IncomingMessage, response: ServerResponse, options: SpaceTicketRouteOptions): Promise<boolean> {
  const boardId = PATH.exec(pathOf(request))?.[1];
  if (boardId === undefined) return false;
  const documentName = `board:${boardId}`;
  const { proximity, members } = options;
  try {
    allowPage(request, response, options.allowedOrigins);
    if (request.method === "OPTIONS") {
      sendPreflight(response);
      return true;
    }
    if (request.method !== "POST") throw new RouteError(405, "method-not-allowed");
    if (!proximity || !members) throw new RouteError(503, "space-tickets-off");
    const token = bearer(request);
    // Voice belongs to people, so an agent token gets no ticket.
    if (isAgentToken(token)) throw new RouteError(401, "unauthorised");
    const { userId } = await options.checkPerson(token).catch(refuseCheck);
    if (!options.allowRequest(userId)) throw new RouteError(429, "rate-limited");
    await checkMember(members, documentName, userId);
    // The space has the name of the document. A bare board id can start with a hyphen, and a space can't.
    const { ticket, expiresAt } = await proximity.ticket(documentName, userId);
    // A removal may have run meanwhile, before this ticket existed. Then nobody may hand it out.
    await checkMember(members, documentName, userId);
    send(response, 201, { ticket, expiresAt });
  } catch (err) {
    if (err instanceof SpaceFault) {
      sendError(response, new RouteError(err.code === "rate-limited" ? 429 : 503, err.code));
    } else if (err instanceof RouteError) {
      sendError(response, err);
    } else {
      options.logger.error({ err }, "space ticket route failed");
      send(response, 500, { error: "internal" });
    }
  }
  return true;
}
