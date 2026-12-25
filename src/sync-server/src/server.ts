import { Database } from "@hocuspocus/extension-database";
import { Server } from "@hocuspocus/server";
import type { Duplex } from "node:stream";
import type { Logger } from "pino";
import pino from "pino";
import { holdsRetired, listNotes, type Note } from "board-model";
import * as Y from "yjs";
import { allowsBoard, isAgentToken, verifyAgentToken } from "./agent-tokens.ts";
import { createKeyRateCap } from "./board-api.ts";
import { createEventStreams } from "./board-events.ts";
import { createHistoryReset, DEFAULT_HISTORY, type HistorySettings } from "./history.ts";
import { handleBoardRoute, type AgentIdentity, type BoardAccess, type BoardRouteOptions } from "./board-routes.ts";
import { pathOf, refuseUpgrade, RouteError, sendError } from "./http.ts";
import { applyAgentEdit } from "./agent-edit.ts";
import { closeAtExpiry } from "./expiry.ts";
import { ANONYMOUS, AuthUnavailable, createTokenCheck, Unauthorised, type AuthSettings, type ConnectionUser } from "./auth.ts";
import { createConnectionCount, createSizeCap, createSyncRequestCheck, createWarnOnce, MAX_BOARD_BYTES } from "./limits.ts";
import { createPresenceStamp } from "./presence.ts";
import { createSignalRelay } from "./signals.ts";
import type { BoardStore } from "./storage.ts";
import { handleTokenRoute } from "./token-routes.ts";
import { handleTurnRoute, type TurnSettings } from "./turn-credentials.ts";
import { createMemoryTokenStore } from "./token-store.ts";

const BOARD_NAME_PATTERN = /^board:[a-z0-9-]{1,64}$/;
const LOG_NAME_LIMIT = 70;
const HEALTH_PATH = "/healthz";
const API_PREFIX = "/api/";

export interface SyncServerOptions {
  port: number;
  /** Interface to listen on. Defaults to 127.0.0.1, so a host run stays local. */
  host?: string;
  /** Browser origins that may connect. A client with no Origin header, such as a server tool, may connect. */
  allowedOrigins?: readonly string[];
  logger?: Logger;
  /** Token checks, or `{ disabled: true }`. Required, so no caller opens boards by accident. */
  auth: AuthSettings;
  /** PostgreSQL board store. Without one, boards live only in memory. */
  store?: BoardStore;
  /** Largest encoded board state in bytes. Defaults to MAX_BOARD_BYTES. Tests set a small cap. */
  maxBoardBytes?: number;
  /** Sync requests per socket in each 10-second window. Defaults to 10. A test raises it to reach the slow-reader check. */
  syncRequestsPerSocket?: number;
  /** Signs and checks agent tokens (ADR-0022). Without it, agent tokens are off. */
  agentTokenSecret?: string | undefined;
  /** Mints short-lived TURN credentials (ADR-0069). Unset turns the route off. */
  turn?: TurnSettings | undefined;
  /** Gap between retries of failed board stores. Defaults to STORE_RETRY_MS. Tests set a short gap. */
  storeRetryMs?: number;
  /** When a board history is rebuilt (ADR-0078). Unset fields take the defaults. */
  history?: Partial<HistorySettings>;
}

// A board whose store failed retries this often until a store works (ADR-0038).
const STORE_RETRY_MS = 5000;
const DEFAULT_ALLOWED_ORIGINS = ["http://127.0.0.1:5173", "http://localhost:5173"];
// One message may carry a board at its cap, plus room for the sync framing (ADR-0030).
const PAYLOAD_MARGIN_BYTES = 64 * 1024;
// A crash loses at most MAX_DEBOUNCE_MS of edits (ADR-0005).
const DEBOUNCE_MS = 2000;
const MAX_DEBOUNCE_MS = 10_000;
// Yjs sync message types. Step 1 asks for the board, and step 2 and update carry one.
const SYNC_STEP_1 = 0;
const SYNC_STEP_2 = 1;
const SYNC_UPDATE = 2;
/** Sync requests per socket, and per person across sockets, in each 10-second window (ADR-0090). */
const SYNC_REQUESTS_PER_SOCKET = 10;
const SYNC_REQUESTS_PER_PERSON = 30;
const SYNC_REQUEST_WINDOW_MS = 10_000;
/** Board connections per socket and per person (ADR-0090). */
const MAX_CONNECTIONS_PER_SOCKET = 8;
const MAX_CONNECTIONS_PER_PERSON = 32;
/** Close code for a client over a sync or connection cap, after HTTP 429 (ADR-0090). */
const RATE_LIMITED_CODE = 4429;
/** Close code for a refused update, after HTTP 413 (ADR-0016). */
const BOARD_TOO_LARGE = { code: 4413, reason: "board-too-large" };
/** Close code for a board whose history was rebuilt, so the client must reload it (ADR-0078). */
const BOARD_RESET = { code: 4409, reason: "board-reset" };

/** A refused connection. Hocuspocus reads the own code and reason fields to close it. */
class Refusal extends Error {
  readonly code?: number;
  readonly reason: string;
  constructor(close: { code?: number; reason: string }) {
    super(close.reason);
    this.name = "Refusal";
    if (close.code !== undefined) this.code = close.code;
    this.reason = close.reason;
  }
}

/** Hocuspocus treats a falsy rejection as "response sent", so this rejects with undefined. */
function responseSent(): Promise<never> {
  // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- Hocuspocus needs a falsy rejection
  return Promise.reject(undefined);
}
/** Close code for a revoked agent token, after HTTP 401 (ADR-0022). */
const TOKEN_REVOKED = { code: 4401, reason: "token-revoked" };
/** Close code for a token past its expiry (ADR-0083). */
const TOKEN_EXPIRED = { code: 4401, reason: "token-expired" };
/** Requests per second per agent token on the board routes (ADR-0023). */
const AGENT_REQUESTS_PER_SECOND = 20;

/** Where board states rest between loads: PostgreSQL, or a map in this process. */
type BoardStates = Pick<BoardStore, "fetch" | "store" | "reset">;

function createMemoryBoardStates(): BoardStates {
  const states = new Map<string, Uint8Array>();
  return {
    fetch(name) {
      return Promise.resolve(states.get(name) ?? null);
    },
    store(name, state) {
      states.set(name, state);
      return Promise.resolve();
    },
    // Memory mode keeps no archive, so old states don't pile up until restart (ADR-0083).
    reset(name, _oldState, newState) {
      states.set(name, newState);
      return Promise.resolve();
    },
  };
}

export interface SyncServer {
  readonly port: number;
  listen(): Promise<void>;
  /** Stores and closes every board. Returns the boards it could not store (ADR-0038). */
  destroy(): Promise<string[]>;
  /** Board history resets run since start (ADR-0078). */
  historyResets(): number;
}

export function createSyncServer(options: SyncServerOptions): SyncServer {
  const logger = options.logger ?? pino();
  const store = options.store;
  const checkToken = createTokenCheck(options.auth);
  const allowedOrigins = new Set(options.allowedOrigins ?? DEFAULT_ALLOWED_ORIGINS);
  const warnOnce = createWarnOnce(logger);
  const stampPresence = createPresenceStamp(warnOnce);
  const relaySignal = createSignalRelay(warnOnce);
  const maxBoardBytes = options.maxBoardBytes ?? MAX_BOARD_BYTES;
  const allowsSize = createSizeCap(maxBoardBytes);
  const checkSyncRequest = createSyncRequestCheck({
    maxBufferedBytes: maxBoardBytes,
    perSocket: options.syncRequestsPerSocket ?? SYNC_REQUESTS_PER_SOCKET,
    perPerson: SYNC_REQUESTS_PER_PERSON,
    windowMs: SYNC_REQUEST_WINDOW_MS,
  });
  const socketConnections = createConnectionCount(MAX_CONNECTIONS_PER_SOCKET);
  const personConnections = createConnectionCount(MAX_CONNECTIONS_PER_PERSON);
  // Without PostgreSQL, token records live in memory, so a restart voids every agent token.
  const agentTokens = store?.agentTokens ?? createMemoryTokenStore();
  // Without PostgreSQL, board states live in a map until the process ends (ADR-0027).
  const boards: BoardStates = store ?? createMemoryBoardStates();
  // Boards whose last store failed. They stay loaded until a store works (ADR-0038).
  const unstored = new Set<string>();
  let stopping = false;
  const storeBoard = async (documentName: string, state: Uint8Array): Promise<void> => {
    try {
      await boards.store(documentName, state);
      unstored.delete(documentName);
    } catch (err) {
      unstored.add(documentName);
      logger.error({ documentName, reason: err instanceof Error ? err.message : "unknown" }, "store failed");
      throw err;
    }
  };

  const allowAgentRequest = createKeyRateCap(AGENT_REQUESTS_PER_SECOND);

  /** Closes a board's sockets and event streams with the reset code, then unloads it (ADR-0078). */
  function closeBoard(documentName: string): void {
    const document = hocuspocus.hocuspocus.documents.get(documentName);
    for (const connection of document?.getConnections() ?? []) connection.close(BOARD_RESET);
    events.closeBoard(documentName, BOARD_RESET.code, BOARD_RESET.reason);
    if (document && document.getConnectionsCount() === 0) {
      void hocuspocus.hocuspocus.unloadDocument(document).catch(() => undefined);
    }
  }
  const history = createHistoryReset({ settings: { ...DEFAULT_HISTORY, ...options.history }, boards, logger, closeBoard });

  /** Checks an agent token's signature and its live record (ADR-0022). Throws Unauthorised. */
  async function identifyAgent(token: string): Promise<AgentIdentity> {
    if (!options.agentTokenSecret) throw new Unauthorised();
    const grant = await verifyAgentToken(options.agentTokenSecret, token);
    const record = await agentTokens.get(grant.tokenId).catch(() => {
      throw new AuthUnavailable();
    });
    const live = record !== null && record.revokedAt === null && record.expiresAt > new Date();
    if (!live || record.ownerId !== grant.ownerId) throw new Unauthorised();
    return { record };
  }

  function agentUser(agent: AgentIdentity): ConnectionUser {
    return {
      userId: `agent:${agent.record.id}`,
      name: agent.record.name,
      agentTokenId: agent.record.id,
      ownerId: agent.record.ownerId,
      expiresAt: agent.record.expiresAt.getTime(),
    };
  }

  /** Checks an agent token for one board on the Hocuspocus WebSocket. */
  async function checkAgent(token: string, documentName: string): Promise<{ user: ConnectionUser; readOnly: boolean }> {
    const agent = await identifyAgent(token);
    if (!allowsBoard(agent.record, documentName)) throw new Unauthorised();
    return { user: agentUser(agent), readOnly: agent.record.access === "read" };
  }

  /** Board reads and edits for the agent routes (ADR-0023). */
  const boardAccess: BoardAccess = {
    async read(documentName) {
      const loaded = hocuspocus.hocuspocus.documents.get(documentName);
      if (loaded) return listNotes(loaded);
      const state = await boards.fetch(documentName);
      if (!state) return [] as Note[];
      const doc = new Y.Doc();
      try {
        Y.applyUpdate(doc, state);
        return listNotes(doc);
      } finally {
        doc.destroy();
      }
    },
    async edit(documentName, agent, change) {
      if (history.resetting.has(documentName)) throw new RouteError(409, BOARD_RESET.reason);
      const connection = await hocuspocus.hocuspocus.openDirectConnection(documentName, { user: agentUser(agent) });
      try {
        const document = connection.document;
        if (!document) throw new Error("direct connection closed");
        return await applyAgentEdit(document, change, {
          isResetting: () => history.resetting.has(documentName),
          allowsSize,
          transact: (apply) => connection.transact(apply),
          onTooLarge: () => logger.warn({ documentName, reason: BOARD_TOO_LARGE.reason }, "refused"),
        });
      } finally {
        await connection.disconnect();
      }
    },
  };

  /** Closes every open connection and event stream of a revoked agent token. */
  function closeAgentConnections(tokenId: string): void {
    events.closeToken(tokenId, TOKEN_REVOKED.code, TOKEN_REVOKED.reason);
    for (const document of hocuspocus.hocuspocus.documents.values()) {
      for (const connection of document.getConnections()) {
        if ((connection.context as { user?: ConnectionUser }).user?.agentTokenId !== tokenId) continue;
        connection.close(TOKEN_REVOKED);
        // The board close leaves the socket open, so the agent would not see the revoke (ADR-0042).
        connection.webSocket.close(TOKEN_REVOKED.code, TOKEN_REVOKED.reason);
      }
    }
  }
  const boardRoutes: BoardRouteOptions = {
    secret: options.agentTokenSecret,
    allowedOrigins,
    logger,
    identify: identifyAgent,
    allowRequest: allowAgentRequest,
    boards: boardAccess,
  };
  const events = createEventStreams({
    routes: boardRoutes,
    logger,
    async follow(documentName, agent) {
      // A direct connection keeps the board loaded while the stream follows it.
      const connection = await hocuspocus.hocuspocus.openDirectConnection(documentName, { user: agentUser(agent) });
      if (!connection.document) throw new Error("direct connection closed");
      return { doc: connection.document, close: () => connection.disconnect() };
    },
  });

  const hocuspocus = new Server({
    port: options.port,
    address: options.host ?? "127.0.0.1",
    websocketOptions: { maxPayload: maxBoardBytes + PAYLOAD_MARGIN_BYTES },
    quiet: true,
    debounce: DEBOUNCE_MS,
    maxDebounce: MAX_DEBOUNCE_MS,
    extensions: [
      new Database({
        fetch: ({ documentName }) => boards.fetch(documentName),
        async store({ documentName, state }) {
          // A reset archives the old history, so an unload must not write it back over the new state.
          if (history.resetting.has(documentName)) return;
          await storeBoard(documentName, state);
          const document = hocuspocus.hocuspocus.documents.get(documentName);
          if (document) {
            history.afterStore(documentName, document).catch((err: unknown) => {
              logger.error({ documentName, reason: err instanceof Error ? err.message : "unknown" }, "history check failed");
            });
          }
        },
      }),
    ],
    beforeUnloadDocument({ documentName }) {
      // Hocuspocus drops a failed store on unload, so an unstored board stays until a retry works.
      if (!stopping && unstored.has(documentName)) return Promise.reject(new Error("board not stored"));
      return Promise.resolve();
    },
    afterUnloadDocument({ documentName }) {
      history.forget(documentName);
      return Promise.resolve();
    },
    onChange({ documentName }) {
      history.noteChange(documentName);
      return Promise.resolve();
    },
    stopOnSignals: false,
    async onRequest({ request, response }) {
      const path = pathOf(request);
      if (path === HEALTH_PATH) {
        if (request.method === "GET" || request.method === "HEAD") {
          response.writeHead(200, { "Content-Type": "text/plain", "Cache-Control": "no-store" });
          response.end(request.method === "GET" ? "ok" : undefined);
        } else {
          sendError(response, new RouteError(405, "method-not-allowed"));
        }
        // Hocuspocus treats a falsy rejection as "response sent".
        return responseSent();
      }
      const handled = await handleTokenRoute(request, response, {
        secret: options.agentTokenSecret,
        store: agentTokens,
        checkPerson: checkToken,
        allowedOrigins,
        logger,
        onRevoke: closeAgentConnections,
      });
      if (handled) return responseSent();
      if (await handleTurnRoute(request, response, { turn: options.turn, checkPerson: checkToken, allowedOrigins, logger })) return responseSent();
      if (await handleBoardRoute(request, response, boardRoutes)) return responseSent();
      // No route took the path. Under /api/, a client gets JSON, not the Hocuspocus welcome text.
      if (path === API_PREFIX.slice(0, -1) || path.startsWith(API_PREFIX)) {
        sendError(response, new RouteError(404, "not-found"));
        return responseSent();
      }
    },
    async onUpgrade({ request, socket, head }) {
      // Hocuspocus skips its own upgrade on a falsy rejection, so the stream keeps the socket.
      const stream = socket as Duplex;
      // Node drops the socket's error listener on upgrade. A client reset would otherwise end the process.
      stream.on("error", () => stream.destroy());
      if (await events.upgrade(request, stream, head as Buffer)) return responseSent();
      // Board sync uses the root path. The API prefix belongs to the agent routes (ADR-0054).
      const path = pathOf(request);
      if (path === API_PREFIX.slice(0, -1) || path.startsWith(API_PREFIX)) {
        refuseUpgrade(stream, new RouteError(404, "not-found"));
        return responseSent();
      }
    },
    async onAuthenticate({ documentName, requestHeaders, token, connectionConfig }): Promise<{ user: ConnectionUser }> {
      const origin = requestHeaders.get("origin");
      if (origin !== null && !allowedOrigins.has(origin)) {
        logger.warn({ origin: origin.slice(0, LOG_NAME_LIMIT) }, "refused");
        throw new Refusal({ reason: "origin-not-allowed" });
      }
      // A board stays refused until its old history unloads, so no client rejoins it (ADR-0078).
      if (history.resetting.has(documentName)) throw new Refusal({ reason: BOARD_RESET.reason });
      if (!BOARD_NAME_PATTERN.test(documentName)) {
        logger.warn({ documentName: documentName.slice(0, LOG_NAME_LIMIT) }, "refused");
        throw new Refusal({ reason: "invalid-board-name" });
      }
      try {
        // Runs before the document loads, so a refused client never reaches it.
        if (!isAgentToken(token)) return { user: await checkToken(token) };
        const agent = await checkAgent(token, documentName);
        // Hocuspocus drops every document update from a read-only connection.
        if (agent.readOnly) connectionConfig.readOnly = true;
        return { user: agent.user };
      } catch (err) {
        const reason = err instanceof AuthUnavailable ? "auth-unavailable" : "unauthorised";
        logger.warn({ reason }, "refused");
        throw new Refusal({ reason });
      }
    },
    beforeHandleAwareness({ connection, document, context, documentName, states, removedClients }) {
      const user = context as { user?: ConnectionUser } | undefined;
      stampPresence({ connection, document, context: user, documentName, states, removedClients });
      return Promise.resolve();
    },
    beforeSync({ connection, context, document, documentName, type, payload }) {
      if (type === SYNC_STEP_1) {
        // The check runs before Hocuspocus encodes the whole board for the reply (ADR-0090).
        const user = (context as { user?: ConnectionUser } | undefined)?.user ?? ANONYMOUS;
        const reason = checkSyncRequest(connection.webSocket as { bufferedAmount?: number }, user.ownerId ?? user.userId);
        if (reason === undefined) return Promise.resolve();
        warnOnce(connection, "refused", { documentName, reason });
        return Promise.reject(new Refusal({ code: RATE_LIMITED_CODE, reason }));
      }
      if (type !== SYNC_STEP_2 && type !== SYNC_UPDATE) return Promise.resolve();
      if (history.resetting.has(documentName)) {
        warnOnce(connection, "refused", { documentName, reason: BOARD_RESET.reason });
        return Promise.reject(new Refusal(BOARD_RESET));
      }
      const retired = history.retiredOf(document);
      if (retired.size > 0 && holdsRetired(payload, retired)) {
        warnOnce(connection, "refused", { documentName, reason: BOARD_RESET.reason });
        return Promise.reject(new Refusal(BOARD_RESET));
      }
      if (allowsSize(document, payload)) return Promise.resolve();
      warnOnce(connection, "refused", { documentName, reason: BOARD_TOO_LARGE.reason });
      // Hocuspocus drops the message and closes this connection with the thrown code and reason.
      return Promise.reject(new Refusal(BOARD_TOO_LARGE));
    },
    onStateless({ connection, document, documentName, payload }) {
      relaySignal({ connection, document, documentName, payload });
      return Promise.resolve();
    },
    connected({ connection, documentName, socketId, context }) {
      const user = (context as { user?: ConnectionUser }).user;
      logger.info({ documentName, socketId, userId: user?.userId }, "connect");
      // A token stops working at its expiry, also on a socket that stays open (ADR-0083).
      const cancel = closeAtExpiry(user?.expiresAt, () => {
        logger.info({ documentName, socketId, reason: TOKEN_EXPIRED.reason }, "closed");
        connection.close(TOKEN_EXPIRED);
      });
      connection.onClose(() => cancel());
      // Each socket and each person hold a capped number of board connections (ADR-0090).
      const person = user === undefined || user.userId === ANONYMOUS.userId ? undefined : (user.ownerId ?? user.userId);
      const socketFits = socketConnections.open(socketId);
      const personFits = person === undefined || personConnections.open(person);
      connection.onClose(() => {
        socketConnections.close(socketId);
        if (person !== undefined) personConnections.close(person);
      });
      if (!socketFits || !personFits) {
        logger.warn({ documentName, socketId, reason: "too-many-connections" }, "refused");
        connection.close({ code: RATE_LIMITED_CODE, reason: "too-many-connections" });
      }
      return Promise.resolve();
    },
    onDisconnect({ documentName, socketId, clientsCount }) {
      logger.info({ documentName, socketId, clientsCount }, "disconnect");
      return Promise.resolve();
    },
  });

  const retry = setInterval(() => hocuspocus.hocuspocus.retryFailedStores(), options.storeRetryMs ?? STORE_RETRY_MS);
  retry.unref();

  return {
    get port() {
      return hocuspocus.address.port;
    },
    async listen() {
      await hocuspocus.listen();
    },
    historyResets: () => history.count(),
    async destroy() {
      stopping = true;
      clearInterval(retry);
      events.closeAll();
      await hocuspocus.destroy();
      return [...unstored];
    },
  };
}
