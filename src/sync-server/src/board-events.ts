import type { IncomingMessage } from "node:http";
import type { Duplex } from "node:stream";
import { listNotes } from "board-model";
import type { Logger } from "pino";
import { WebSocketServer, type WebSocket } from "ws";
import type * as Y from "yjs";
import { matchBoardRoute } from "./board-api.ts";
import { AuthUnavailable } from "./auth.ts";
import { closeAtExpiry } from "./expiry.ts";
import { BoardRefused } from "./membership.ts";
import { authoriseAgent, recheckAgent, type AgentIdentity, type BoardRouteOptions } from "./board-routes.ts";
import { pathOf, refuseUpgrade, RouteError } from "./http.ts";

/** At most 10 stream messages per second. The last change in a window always goes out (ADR-0023). */
export const STREAM_INTERVAL_MS = 100;
/** The stream takes no messages. A frame past this size closes it with 1009, before the 1008 rule runs. */
const MAX_INBOUND_BYTES = 1024;
/** Open streams one agent token may hold (ADR-0029). */
export const MAX_STREAMS_PER_TOKEN = 5;

/** Keeps a board loaded while a stream follows it. */
export interface BoardFollow {
  doc: Y.Doc;
  close(): Promise<void>;
}

/**
 * Opens a follow, and closes it again if a reset began meanwhile (ADR-0092).
 * A stream that holds the old document would keep the board from unloading.
 */
export async function followUnlessResetting(open: () => Promise<BoardFollow>, isResetting: () => boolean): Promise<BoardFollow> {
  const refusal = () => new RouteError(409, "board-reset");
  if (isResetting()) throw refusal();
  const follow = await open();
  if (!isResetting()) return follow;
  await follow.close();
  throw refusal();
}

export interface EventStreamOptions {
  routes: BoardRouteOptions;
  logger: Logger;
  follow(documentName: string, agent: AgentIdentity): Promise<BoardFollow>;
  /** True while a history reset replaces the board. */
  isResetting(documentName: string): boolean;
}

export interface EventStreams {
  /** Takes the upgrade of an event stream path. Returns false for any other path. */
  upgrade(request: IncomingMessage, socket: Duplex, head: Buffer): Promise<boolean>;
  closeToken(tokenId: string, code: number, reason: string): void;
  closeBoard(documentName: string, code: number, reason: string): void;
  /** Closes the board's streams of every token that the person owns. */
  closeOwner(documentName: string, ownerId: string, code: number, reason: string): void;
  closeAll(): void;
  /** Each open stream: its board, and the token and person behind it. */
  open(): { documentName: string; tokenId: string; ownerId: string }[];
}

/** Serves `/api/v1/boards/{id}/events` for agent tokens (ADR-0023). */
export function createEventStreams(options: EventStreamOptions): EventStreams {
  const server = new WebSocketServer({ noServer: true, maxPayload: MAX_INBOUND_BYTES });
  const byToken = new Map<string, Set<WebSocket>>();
  // Each stream of a board, with the record of its token.
  const byBoard = new Map<string, Map<WebSocket, AgentIdentity["record"]>>();
  // Upgrades past the checks but not yet open, so parallel upgrades count towards the cap.
  const pending = new Map<string, number>();

  function start(socket: WebSocket, agent: AgentIdentity, documentName: string): void {
    const tokenId = agent.record.id;
    const sockets = byToken.get(tokenId) ?? new Set<WebSocket>();
    byToken.set(tokenId, sockets);
    sockets.add(socket);
    const boardSockets = byBoard.get(documentName) ?? new Map<WebSocket, AgentIdentity["record"]>();
    byBoard.set(documentName, boardSockets);
    boardSockets.set(socket, agent.record);
    options.logger.info({ tokenId, documentName }, "agent stream open");

    let follow: BoardFollow | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let lastSent = 0;
    const sendNotes = () => {
      timer = undefined;
      lastSent = Date.now();
      if (follow && socket.readyState === socket.OPEN) socket.send(JSON.stringify({ type: "notes", notes: listNotes(follow.doc) }));
    };
    const onUpdate = () => {
      if (timer) return;
      timer = setTimeout(sendNotes, Math.max(0, lastSent + STREAM_INTERVAL_MS - Date.now()));
    };

    let closed = false;
    // A bad frame raises an error on this socket alone. Without a listener it would stop the process.
    socket.on("error", (err) => {
      options.logger.warn({ tokenId, documentName, reason: err.message }, "agent stream error");
    });
    // The stream takes no messages (ADR-0029). Control frames such as ping stay with ws.
    socket.on("message", () => socket.close(1008, "no-messages"));
    // The stream ends when its token expires (ADR-0083).
    const cancelExpiry = closeAtExpiry(agent.record.expiresAt.getTime(), () => socket.close(4401, "token-expired"));
    socket.on("close", () => {
      cancelExpiry();
      closed = true;
      sockets.delete(socket);
      if (sockets.size === 0) byToken.delete(tokenId);
      boardSockets.delete(socket);
      if (boardSockets.size === 0) byBoard.delete(documentName);
      if (timer) clearTimeout(timer);
      follow?.doc.off("update", onUpdate);
      void follow?.close();
      options.logger.info({ tokenId, documentName }, "agent stream closed");
    });

    options
      .follow(documentName, agent)
      .then((opened) => {
        if (closed) return opened.close();
        follow = opened;
        opened.doc.on("update", onUpdate);
        sendNotes();
      })
      .catch((err: unknown) => {
        if (err instanceof RouteError) return socket.close(4000 + err.status, err.code);
        options.logger.error({ err }, "agent stream failed");
        socket.close(1011, "internal");
      });
  }

  return {
    async upgrade(request, socket, head) {
      const route = matchBoardRoute(pathOf(request));
      if (!route || route.kind !== "events") return false;
      let agent: AgentIdentity;
      try {
        agent = await authoriseAgent(request, route.boardId, options.routes);
        // A stream on a board that resets would hold its old document loaded (ADR-0092).
        if (options.isResetting(`board:${route.boardId}`)) throw new RouteError(409, "board-reset");
      } catch (err) {
        refuseUpgrade(socket, err instanceof RouteError ? err : new RouteError(500, "internal"));
        return true;
      }
      const tokenId = agent.record.id;
      const held = (byToken.get(tokenId)?.size ?? 0) + (pending.get(tokenId) ?? 0);
      if (held >= MAX_STREAMS_PER_TOKEN) {
        refuseUpgrade(socket, new RouteError(429, "too-many-streams"));
        return true;
      }
      pending.set(tokenId, (pending.get(tokenId) ?? 0) + 1);
      // A failed handshake never calls back, so a socket close also releases the slot. Each runs once.
      let released = false;
      const release = () => {
        if (released) return;
        released = true;
        const left = (pending.get(tokenId) ?? 1) - 1;
        if (left > 0) pending.set(tokenId, left);
        else pending.delete(tokenId);
      };
      socket.once("close", release);
      server.handleUpgrade(request, socket, head, (ws) => {
        release();
        start(ws, agent, `board:${route.boardId}`);
        // A revoke or removal between the first check and the registration closed nothing, so check again (ADR-0053).
        recheckAgent(request, `board:${route.boardId}`, options.routes).catch((err: unknown) => {
          if (ws.readyState !== ws.OPEN) return;
          // An outage also closes the stream, but it never claims a revoke (ADR-0092).
          if (err instanceof AuthUnavailable) ws.close(4503, "auth-unavailable");
          else if (err instanceof BoardRefused) ws.close(4403, err.reason);
          else ws.close(4401, "token-revoked");
        });
      });
      return true;
    },
    closeToken(tokenId, code, reason) {
      for (const socket of byToken.get(tokenId) ?? []) socket.close(code, reason);
    },
    closeBoard(documentName, code, reason) {
      for (const socket of byBoard.get(documentName)?.keys() ?? []) socket.close(code, reason);
    },
    closeOwner(documentName, ownerId, code, reason) {
      for (const [socket, record] of byBoard.get(documentName) ?? []) if (record.ownerId === ownerId) socket.close(code, reason);
    },
    closeAll() {
      for (const sockets of byToken.values()) for (const socket of sockets) socket.terminate();
    },
    open: () =>
      [...byBoard].flatMap(([documentName, sockets]) => [...sockets.values()].map(({ id, ownerId }) => ({ documentName, tokenId: id, ownerId }))),
  };
}
