import type { IncomingMessage, ServerResponse } from "node:http";
import { BoardModelError, createNote, deleteNote, listNotes, moveNote, setNoteText, type Note } from "board-model";
import type { Logger } from "pino";
import type * as Y from "yjs";
import type { AgentTokenRecord } from "./agent-tokens.ts";
import { allowsBoard, isAgentToken } from "./agent-tokens.ts";
import { matchBoardRoute, newNoteRequest, noteChange } from "./board-api.ts";
import { bearer, pathOf, readJson, refuseCheck, RouteError, send, sendError } from "./http.ts";

export const MAX_NOTE_BODY_BYTES = 16 * 1024;

/** The refusal of a call past a rate cap or a byte budget. */
export const tooManyRequests = (): RouteError => new RouteError(429, "too-many-requests");

/** An agent token that passed its signature and record checks. */
export interface AgentIdentity {
  record: AgentTokenRecord;
}

/** How the routes reach boards. `server.ts` supplies them, so this module holds no Hocuspocus code. */
export interface BoardAccess {
  /** Throws 429 once the owner's byte budget is spent (ADR-0096). */
  read(documentName: string, agent: AgentIdentity): Promise<Note[]>;
  /** Runs `change` on a copy, checks the size cap, then applies it. Throws 413 `board-too-large`, or 429 as `read` does. */
  edit<T>(documentName: string, agent: AgentIdentity, change: (doc: Y.Doc) => T): Promise<T>;
}

export interface BoardRouteOptions {
  secret: string | undefined;
  allowedOrigins: ReadonlySet<string>;
  logger: Logger;
  identify(token: string): Promise<AgentIdentity>;
  /** Throws when the token's owner is not a member of the board (ADR-0093). */
  checkOwner(agent: AgentIdentity, documentName: string): Promise<void>;
  /** Counts a call against its token and its token's owner (ADR-0023, ADR-0096). */
  allowRequest(agent: AgentIdentity): boolean;
  boards: BoardAccess;
}

/**
 * Checks the caller of an agent route under `/api/v1/boards/{id}`: origin, agent token, live record, scope,
 * rate, and the owner's membership (ADR-0023, ADR-0093). Throws a RouteError. The event stream uses it for its upgrade too.
 */
export async function authoriseAgent(
  request: IncomingMessage,
  boardId: string,
  options: BoardRouteOptions,
): Promise<AgentIdentity> {
  const origin = request.headers.origin;
  if (origin !== undefined && !options.allowedOrigins.has(origin)) throw new RouteError(403, "origin-not-allowed");
  if (!options.secret) throw new RouteError(503, "agent-tokens-off");
  const token = bearer(request);
  if (!token || !isAgentToken(token)) throw new RouteError(401, "unauthorised");
  const agent = await options.identify(token).catch(refuseCheck);
  if (!allowsBoard(agent.record, `board:${boardId}`)) throw new RouteError(403, "out-of-scope");
  if (!options.allowRequest(agent)) throw tooManyRequests();
  await options.checkOwner(agent, `board:${boardId}`).catch(refuseCheck);
  return agent;
}

function needsWrite(agent: AgentIdentity): void {
  if (agent.record.access !== "write") throw new RouteError(403, "read-only");
}

async function parse<T>(request: IncomingMessage, schema: { safeParse(value: unknown): { success: true; data: T } | { success: false } }): Promise<T> {
  const parsed = schema.safeParse(await readJson(request, MAX_NOTE_BODY_BYTES));
  if (!parsed.success) throw new RouteError(400, "invalid-request");
  return parsed.data;
}

/** Checks the token and its owner again, so a revoke or a removal during an upload or upgrade counts (ADR-0042). */
export async function recheckAgent(request: IncomingMessage, documentName: string, options: BoardRouteOptions): Promise<void> {
  const agent = await options.identify(bearer(request) ?? "");
  await options.checkOwner(agent, documentName);
}

function noteIn(doc: Y.Doc, id: string): Note {
  const note = listNotes(doc).find((item) => item.id === id);
  if (!note) throw new RouteError(404, "not-found");
  return note;
}

/** Serves the agent note routes. Returns false for any other path. */
export async function handleBoardRoute(
  request: IncomingMessage,
  response: ServerResponse,
  options: BoardRouteOptions,
): Promise<boolean> {
  const route = matchBoardRoute(pathOf(request));
  if (!route) return false;
  const documentName = `board:${route.boardId}`;
  try {
    if (route.kind === "events") throw new RouteError(426, "upgrade-required");
    const agent = await authoriseAgent(request, route.boardId, options);
    const log = (action: string) =>
      options.logger.info({ tokenId: agent.record.id, documentName, action }, "agent edit");

    if (route.kind === "notes" && request.method === "GET") {
      send(response, 200, { notes: await options.boards.read(documentName, agent) });
    } else if (route.kind === "notes" && request.method === "POST") {
      needsWrite(agent);
      const input = await parse(request, newNoteRequest);
      await recheckAgent(request, documentName, options).catch(refuseCheck);
      const note = await options.boards.edit(documentName, agent, (doc) => noteIn(doc, createNote(doc, input)));
      log("create");
      send(response, 201, { note });
    } else if (route.kind === "note" && request.method === "PATCH") {
      needsWrite(agent);
      const change = await parse(request, noteChange);
      await recheckAgent(request, documentName, options).catch(refuseCheck);
      const note = await options.boards.edit(documentName, agent, (doc) => {
        noteIn(doc, route.noteId);
        if (change.x !== undefined && change.y !== undefined) moveNote(doc, route.noteId, change.x, change.y);
        if (change.text !== undefined) setNoteText(doc, route.noteId, change.text);
        return noteIn(doc, route.noteId);
      });
      log("update");
      send(response, 200, { note });
    } else if (route.kind === "note" && request.method === "DELETE") {
      needsWrite(agent);
      await options.boards.edit(documentName, agent, (doc) => {
        if (!deleteNote(doc, route.noteId)) throw new RouteError(404, "not-found");
      });
      log("delete");
      send(response, 204);
    } else {
      throw new RouteError(405, "method-not-allowed");
    }
  } catch (err) {
    if (err instanceof RouteError) sendError(response, err);
    else if (err instanceof BoardModelError) sendError(response, new RouteError(400, "invalid-request"));
    else {
      options.logger.error({ err }, "agent route failed");
      send(response, 500, { error: "internal" });
    }
  }
  return true;
}
