import { Database } from "@hocuspocus/extension-database";
import { Server } from "@hocuspocus/server";
import type { Logger } from "pino";
import pino from "pino";
import { allowsBoard, isAgentToken, verifyAgentToken } from "./agent-tokens.ts";
import { createTokenCheck, Unauthorised, type AuthSettings, type ConnectionUser } from "./auth.ts";
import { createSizeCap, createWarnOnce, MAX_BOARD_BYTES } from "./limits.ts";
import { createPresenceStamp } from "./presence.ts";
import { createSignalRelay } from "./signals.ts";
import type { BoardStore } from "./storage.ts";
import { handleTokenRoute } from "./token-routes.ts";
import { createMemoryTokenStore } from "./token-store.ts";

const BOARD_NAME_PATTERN = /^board:[a-z0-9-]{1,64}$/;
const LOG_NAME_LIMIT = 70;
const HEALTH_PATH = "/healthz";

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
  /** Signs and checks agent tokens (ADR-0022). Without it, agent tokens are off. */
  agentTokenSecret?: string | undefined;
}

const DEFAULT_ALLOWED_ORIGINS = ["http://127.0.0.1:5173", "http://localhost:5173"];
const MAX_PAYLOAD_BYTES = 1024 * 1024;
// A crash loses at most MAX_DEBOUNCE_MS of edits (ADR-0005).
const DEBOUNCE_MS = 2000;
const MAX_DEBOUNCE_MS = 10_000;
// Yjs sync message types that carry an update: sync step 2 and update.
const SYNC_STEP_2 = 1;
const SYNC_UPDATE = 2;
/** Close code for a refused update, after HTTP 413 (ADR-0016). */
const BOARD_TOO_LARGE = { code: 4413, reason: "board-too-large" };
/** Close code for a revoked agent token, after HTTP 401 (ADR-0022). */
const TOKEN_REVOKED = { code: 4401, reason: "token-revoked" };

export interface SyncServer {
  readonly port: number;
  listen(): Promise<void>;
  destroy(): Promise<void>;
}

export function createSyncServer(options: SyncServerOptions): SyncServer {
  const logger = options.logger ?? pino();
  const store = options.store;
  const checkToken = createTokenCheck(options.auth);
  const allowedOrigins = new Set(options.allowedOrigins ?? DEFAULT_ALLOWED_ORIGINS);
  const warnOnce = createWarnOnce(logger);
  const stampPresence = createPresenceStamp(warnOnce);
  const relaySignal = createSignalRelay(warnOnce);
  const allowsSize = createSizeCap(options.maxBoardBytes ?? MAX_BOARD_BYTES);
  // Without PostgreSQL, token records live in memory, so a restart voids every agent token.
  const agentTokens = store?.agentTokens ?? createMemoryTokenStore();

  /** Checks an agent token, its live record, and its scope for one board. */
  async function checkAgent(token: string, documentName: string): Promise<{ user: ConnectionUser; readOnly: boolean }> {
    if (!options.agentTokenSecret) throw new Unauthorised();
    const grant = await verifyAgentToken(options.agentTokenSecret, token);
    const record = await agentTokens.get(grant.tokenId);
    const live = record !== null && record.revokedAt === null && record.expiresAt > new Date();
    if (!live || record.ownerId !== grant.ownerId || !allowsBoard(record, documentName)) throw new Unauthorised();
    return {
      user: { userId: `agent:${record.id}`, name: record.name, agentTokenId: record.id },
      readOnly: record.access === "read",
    };
  }

  /** Closes every open connection of a revoked agent token. */
  function closeAgentConnections(tokenId: string): void {
    for (const document of hocuspocus.hocuspocus.documents.values()) {
      for (const connection of document.getConnections()) {
        if ((connection.context as { user?: ConnectionUser }).user?.agentTokenId === tokenId) connection.close(TOKEN_REVOKED);
      }
    }
  }
  const hocuspocus = new Server({
    port: options.port,
    address: options.host ?? "127.0.0.1",
    websocketOptions: { maxPayload: MAX_PAYLOAD_BYTES },
    quiet: true,
    debounce: DEBOUNCE_MS,
    maxDebounce: MAX_DEBOUNCE_MS,
    extensions: store
      ? [
          new Database({
            fetch: ({ documentName }) => store.fetch(documentName),
            store: ({ documentName, state }) => store.store(documentName, state),
          }),
        ]
      : [],
    stopOnSignals: false,
    async onRequest({ request, response }) {
      if (request.method === "GET" && request.url?.split("?")[0] === HEALTH_PATH) {
        response.writeHead(200, { "Content-Type": "text/plain" });
        response.end("ok");
        // Hocuspocus treats a falsy rejection as "response sent".
        throw undefined;
      }
      const handled = await handleTokenRoute(request, response, {
        secret: options.agentTokenSecret,
        store: agentTokens,
        checkPerson: checkToken,
        allowedOrigins,
        logger,
        onRevoke: closeAgentConnections,
      });
      if (handled) throw undefined;
    },
    async onAuthenticate({ documentName, requestHeaders, token, connectionConfig }): Promise<{ user: ConnectionUser }> {
      const origin = requestHeaders.get("origin");
      if (origin !== null && !allowedOrigins.has(origin)) {
        logger.warn({ origin: origin.slice(0, LOG_NAME_LIMIT) }, "refused");
        throw { reason: "origin-not-allowed" };
      }
      if (!BOARD_NAME_PATTERN.test(documentName)) {
        logger.warn({ documentName: documentName.slice(0, LOG_NAME_LIMIT) }, "refused");
        throw { reason: "invalid-board-name" };
      }
      try {
        // Runs before the document loads, so a refused client never reaches it.
        if (!isAgentToken(token)) return { user: await checkToken(token) };
        const agent = await checkAgent(token, documentName);
        // Hocuspocus drops every document update from a read-only connection.
        if (agent.readOnly) connectionConfig.readOnly = true;
        return { user: agent.user };
      } catch {
        logger.warn({ reason: "unauthorised" }, "refused");
        throw { reason: "unauthorised" };
      }
    },
    async beforeHandleAwareness({ connection, context, documentName, states, removedClients }) {
      stampPresence({ connection, context, documentName, states, removedClients });
    },
    async beforeSync({ connection, document, documentName, type, payload }) {
      if (type !== SYNC_STEP_2 && type !== SYNC_UPDATE) return;
      if (allowsSize(document, payload)) return;
      warnOnce(connection, "refused", { documentName, reason: BOARD_TOO_LARGE.reason });
      // Hocuspocus drops the message and closes this connection with the thrown code and reason.
      throw BOARD_TOO_LARGE;
    },
    async onStateless({ connection, document, documentName, payload }) {
      relaySignal({ connection, document, documentName, payload });
    },
    async connected({ documentName, socketId, context }) {
      const user = (context as { user?: ConnectionUser }).user;
      logger.info({ documentName, socketId, userId: user?.userId }, "connect");
    },
    async onDisconnect({ documentName, socketId, clientsCount }) {
      logger.info({ documentName, socketId, clientsCount }, "disconnect");
    },
  });

  return {
    get port() {
      return hocuspocus.address.port;
    },
    async listen() {
      await hocuspocus.listen();
    },
    async destroy() {
      await hocuspocus.destroy();
    },
  };
}
