import { setTimeout as delay } from "node:timers/promises";
import { Database } from "@hocuspocus/extension-database";
import { Server, type Connection } from "@hocuspocus/server";
import type { Duplex } from "node:stream";
import type { Logger } from "pino";
import pino from "pino";
import { holdsRetired, listNotes, type Note } from "board-model";
import * as Y from "yjs";
import { allowsBoard, isAgentToken, verifyAgentToken } from "./agent-tokens.ts";
import { createKeyRateCap } from "./board-api.ts";
import { createEventStreams, followUnlessResetting } from "./board-events.ts";
import { createHistoryReset, DEFAULT_HISTORY, type HistorySettings } from "./history.ts";
import { handleBoardRoute, tooManyRequests, type AgentIdentity, type BoardAccess, type BoardRouteOptions } from "./board-routes.ts";
import { pathOf, refuseUpgrade, RouteError, sendError } from "./http.ts";
import { applyAgentEdit } from "./agent-edit.ts";
import { ANONYMOUS, AuthUnavailable, createTokenCheck, Unauthorised, type AuthSettings, type ConnectionUser } from "./auth.ts";
import { createByteBudget, createConnectionCount, createSizeCap, createSyncRequestCheck, createWarnOnce, MAX_BOARD_BYTES } from "./limits.ts";
import { BoardRefused, createMemoryMembership, type MembershipStore } from "./membership.ts";
import { handleMemberRoute } from "./member-routes.ts";
import { createPresenceStamp } from "./presence.ts";
import type { ProximityClient } from "./proximity.ts";
import { handleSpaceTicketRoute } from "./space-ticket-route.ts";
import type { BoardStore } from "./storage.ts";
import { handleTokenRoute } from "./token-routes.ts";
import { createTokenSession, type TokenSession } from "./token-session.ts";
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
  /** Who may open each board (ADR-0093). Defaults to the store's records, or to memory. */
  members?: MembershipStore;
  /** Largest encoded board state in bytes. Defaults to MAX_BOARD_BYTES. Tests set a small cap. */
  maxBoardBytes?: number;
  /** Sync requests per socket in each 10-second window. Defaults to 10. A test raises it to reach the slow-reader check. */
  syncRequestsPerSocket?: number;
  /** Signs and checks agent tokens (ADR-0022). Without it, agent tokens are off. */
  agentTokenSecret?: string | undefined;
  /** Gets tickets for the space of a board, and ends the voice of a removed person (ADR-0103). Unset turns both off. */
  proximity?: ProximityClient | undefined;
  /** Gap between retries of failed board stores. Defaults to STORE_RETRY_MS. Tests set a short gap. */
  storeRetryMs?: number;
  /** When a board history is rebuilt (ADR-0078). Unset fields take the defaults. */
  history?: Partial<HistorySettings>;
}

/** The waits before a membership check that can't run tries again. */
const RECHECK_RETRY_MS: readonly number[] = [200, 600];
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
/** Close code for a renewed token that fails its check (ADR-0092). */
const UNAUTHORISED = { code: 4401, reason: "unauthorised" };
/** Close code for a token check that can't run, after HTTP 503 (ADR-0092). */
const AUTH_UNAVAILABLE = { code: 4503, reason: "auth-unavailable" };
/** Close code for a person who is not a member of the board, or no longer one, after HTTP 403 (ADR-0093). */
const NOT_A_MEMBER = { code: 4403, reason: "not-a-member" };
/** Requests per second per agent token on the board routes (ADR-0023). */
const AGENT_REQUESTS_PER_SECOND = 20;
/** Requests and handled board bytes per second for all agent tokens of one person (ADR-0096). */
const OWNER_REQUESTS_PER_SECOND = 60;
const OWNER_BYTES_PER_SECOND = 8 * 1024 * 1024;
/** Tickets for the voice space per person in each minute (ADR-0103). */
const SPACE_TICKETS_PER_MINUTE = 10;
/** Invites, joins, and removals per person in each minute (ADR-0103). */
const MEMBER_CHANGES_PER_MINUTE = 30;
/** About what one note adds to a list beside its text. */
const NOTE_WEIGHT_BYTES = 150;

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
  /** Boards in memory now. A board leaves once nobody uses it and its last store succeeded (ADR-0098). */
  openBoards(): number;
}

export function createSyncServer(options: SyncServerOptions): SyncServer {
  const logger = options.logger ?? pino();
  const store = options.store;
  const checkToken = createTokenCheck(options.auth);
  const allowedOrigins = new Set(options.allowedOrigins ?? DEFAULT_ALLOWED_ORIGINS);
  const warnOnce = createWarnOnce(logger);
  const stampPresence = createPresenceStamp(warnOnce);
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
  // With auth off, every client is one anonymous user, so nobody owns a board (ADR-0093).
  const members = "disabled" in options.auth ? undefined : (options.members ?? store?.members ?? createMemoryMembership());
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
  const allowOwnerRequest = createKeyRateCap(OWNER_REQUESTS_PER_SECOND);
  const allowSpaceTicket = createKeyRateCap(SPACE_TICKETS_PER_MINUTE, 60_000);
  const allowMemberChange = createKeyRateCap(MEMBER_CHANGES_PER_MINUTE, 60_000);
  const ownerBytes = createByteBudget(OWNER_BYTES_PER_SECOND);
  // With auth off, everyone shares one id, so the owner limits stay out (ADR-0090).
  const checkBytes = ({ record }: AgentIdentity): void => {
    if (record.ownerId !== ANONYMOUS.userId && !ownerBytes.open(record.ownerId)) throw tooManyRequests();
  };

  /** Closes a board's sockets and event streams with the reset code, then unloads it (ADR-0078). */
  function closeBoard(documentName: string): void {
    // The reset wrote the new state, so an earlier failed store no longer holds the board (ADR-0092).
    unstored.delete(documentName);
    const document = hocuspocus.hocuspocus.documents.get(documentName);
    for (const connection of document?.getConnections() ?? []) connection.close(BOARD_RESET);
    events.closeBoard(documentName, BOARD_RESET.code, BOARD_RESET.reason);
    if (document && document.getConnectionsCount() === 0) {
      void hocuspocus.hocuspocus.unloadDocument(document).catch(() => undefined);
    }
  }
  /** Stores a loaded board now. The Hocuspocus queue keeps it in order, and a failure adds it to `unstored`. */
  async function storeLive(documentName: string): Promise<void> {
    const instance = hocuspocus.hocuspocus;
    const document = instance.documents.get(documentName);
    if (!document) return;
    await instance.storeDocumentHooks(
      document,
      {
        instance,
        document,
        documentName,
        clientsCount: document.getConnectionsCount(),
        lastContext: {},
        lastTransactionOrigin: { source: "local" },
      },
      true,
    );
  }
  const retrying = new Map<string, Promise<void>>();
  /**
   * Stores each board whose last store failed, and waits for the retries that already run. The Hocuspocus
   * retry skips a board with people on it, and their edits would wait for the last one to leave (ADR-0092).
   */
  async function storeUnstored(): Promise<void> {
    for (const name of unstored) {
      if (retrying.has(name) || history.resetting.has(name)) continue;
      retrying.set(name, storeLive(name).finally(() => retrying.delete(name)));
    }
    await Promise.all(retrying.values());
  }
  function logRetryFailure(err: unknown): void {
    logger.error({ reason: err instanceof Error ? err.message : "unknown" }, "store retry failed");
  }
  const history = createHistoryReset({
    settings: { ...DEFAULT_HISTORY, ...options.history },
    boards: {
      ...(boards.reset && {
        async reset(name: string, oldState: Uint8Array, newState: Uint8Array) {
          // A store that ends after the reset would write the old history back, or hold the board (ADR-0092).
          // The lock covers the whole store, so the board can unload once the reset closes it.
          await hocuspocus.hocuspocus.documents.get(name)?.saveMutex.waitForUnlock();
          await boards.reset?.(name, oldState, newState);
        },
      }),
    },
    logger,
    closeBoard,
    // Stores during the reset wrote nothing, and the board stayed loaded, so its document holds every edit.
    onFailed: (documentName) => void storeLive(documentName).catch(logRetryFailure),
  });

  /** Reads an agent token record. Undefined means revoked, expired, or gone. Throws AuthUnavailable. */
  async function liveRecord(tokenId: string): Promise<AgentIdentity["record"] | undefined> {
    const record = await agentTokens.get(tokenId).catch(() => {
      throw new AuthUnavailable();
    });
    return record !== null && record.revokedAt === null && record.expiresAt > new Date() ? record : undefined;
  }

  /** Checks an agent token's signature and its live record (ADR-0022). Throws Unauthorised. */
  async function identifyAgent(token: string): Promise<AgentIdentity> {
    if (!options.agentTokenSecret) throw new Unauthorised();
    const grant = await verifyAgentToken(options.agentTokenSecret, token);
    const record = await liveRecord(grant.tokenId);
    if (record?.ownerId !== grant.ownerId) throw new Unauthorised();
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

  /** Opens a board for a person, who becomes its owner when it has no member (ADR-0093). Throws BoardRefused. */
  async function openAsPerson(person: ConnectionUser, documentName: string): Promise<void> {
    if (!members) return;
    const result = await members.open(documentName, person).catch(() => {
      throw new AuthUnavailable();
    });
    if (result === "not-a-member" || result === "too-many-boards") throw new BoardRefused(result);
  }

  /** The boards of the list that the person belongs to. Throws AuthUnavailable. */
  function boardsOfPerson(from: MembershipStore, userId: string, documentNames: readonly string[]): Promise<string[]> {
    return from.memberOf(userId, documentNames).catch(() => {
      throw new AuthUnavailable();
    });
  }

  /** Throws BoardRefused unless the person belongs to every board. Never claims one. */
  async function checkMember(userId: string, documentNames: readonly string[]): Promise<void> {
    if (!members) return;
    const found = await boardsOfPerson(members, userId, documentNames);
    if (found.length !== documentNames.length) throw new BoardRefused("not-a-member");
  }

  /** Checks an agent token for one board on the Hocuspocus WebSocket. */
  async function checkAgent(token: string, documentName: string): Promise<{ user: ConnectionUser; readOnly: boolean }> {
    const agent = await identifyAgent(token);
    if (!allowsBoard(agent.record, documentName)) throw new Unauthorised();
    await checkMember(agent.record.ownerId, [documentName]);
    return { user: agentUser(agent), readOnly: agent.record.access === "read" };
  }

  /** Checks a person or agent token for one board. New and renewed tokens share it. */
  async function authorise(token: string, documentName: string): Promise<{ user: ConnectionUser; readOnly: boolean }> {
    if (isAgentToken(token)) return checkAgent(token, documentName);
    const user = await checkToken(token);
    await openAsPerson(user, documentName);
    return { user, readOnly: false };
  }

  const sessions = new WeakMap<Connection, TokenSession>();
  /** The token session of a connection. A token message can arrive before `connected` runs, so either may start it. */
  function sessionOf(connection: Connection, socketId: string): TokenSession {
    const existing = sessions.get(connection);
    if (existing) return existing;
    const documentName = connection.document.name;
    const user = (connection.context as { user?: ConnectionUser }).user;
    // A token stops working at its expiry, also on a socket that stays open (ADR-0083).
    const session = createTokenSession({
      expiresAt: user?.expiresAt,
      async check(token) {
        const next = await authorise(token, documentName);
        // A renewal never switches the user, the agent token, or the access of a socket (ADR-0092).
        const same =
          next.user.userId === user?.userId && next.user.agentTokenId === user.agentTokenId && next.readOnly === connection.readOnly;
        if (!same) throw new Unauthorised();
        return next.user.expiresAt;
      },
      onExpired() {
        logger.info({ documentName, socketId, reason: TOKEN_EXPIRED.reason }, "closed");
        connection.close(TOKEN_EXPIRED);
      },
      onRefused(err) {
        const close = err instanceof BoardRefused ? NOT_A_MEMBER : UNAUTHORISED;
        logger.warn({ documentName, socketId, reason: close.reason }, "closed");
        connection.close(close);
      },
      onUnavailable: () => warnOnce(connection, "token renewal not checked", { documentName, reason: AUTH_UNAVAILABLE.reason }),
    });
    sessions.set(connection, session);
    connection.onClose(() => session.end());
    return session;
  }

  /** Closes an agent connection. The board close leaves the socket open, so the agent would not see it (ADR-0042). */
  function closeAgent(connection: Connection, close: { code: number; reason: string }): void {
    connection.close(close);
    connection.webSocket.close(close.code, close.reason);
  }

  /**
   * Checks the agent token and the membership again once a connection joined the board, since a revoke or a
   * removal before that found no connection to close (ADR-0092, ADR-0093). A check that can't run gets two more
   * tries, since a page joins a closed board again only on a reload. A lasting outage then closes it too.
   */
  async function recheck(connection: Connection, user: ConnectionUser, retries = RECHECK_RETRY_MS): Promise<void> {
    let close = TOKEN_REVOKED;
    try {
      if (user.agentTokenId === undefined || (await liveRecord(user.agentTokenId))) {
        await checkMember(user.ownerId ?? user.userId, [connection.document.name]);
        return;
      }
    } catch (err) {
      close = err instanceof BoardRefused ? NOT_A_MEMBER : AUTH_UNAVAILABLE;
    }
    if (!connection.document.hasConnection(connection)) return;
    const [wait, ...later] = retries;
    if (close === AUTH_UNAVAILABLE && wait !== undefined) {
      await delay(wait, undefined, { ref: false });
      if (connection.document.hasConnection(connection)) await recheck(connection, user, later);
      return;
    }
    logger.warn({ documentName: connection.document.name, reason: close.reason }, "closed");
    // A lost membership ends one board, so an agent keeps its other boards on the same socket.
    if (user.agentTokenId === undefined || close === NOT_A_MEMBER) connection.close(close);
    else closeAgent(connection, close);
  }

  /** Closes a former member's connections to one board, and those of their agent tokens (ADR-0093). */
  function closeMember(documentName: string, userId: string): void {
    events.closeOwner(documentName, userId, NOT_A_MEMBER.code, NOT_A_MEMBER.reason);
    for (const connection of hocuspocus.hocuspocus.documents.get(documentName)?.getConnections() ?? []) {
      const user = (connection.context as { user?: ConnectionUser }).user;
      if ((user?.ownerId ?? user?.userId) === userId) connection.close(NOT_A_MEMBER);
    }
  }

  /** Ends the board connections and the voice of a person whom this server removed (ADR-0103). */
  function removeMember(documentName: string, userId: string): void {
    closeMember(documentName, userId);
    // The other servers of the database close their own connections, but one call to the service is enough.
    options.proximity?.remove(documentName, userId, async () => (await members?.role(documentName, userId)) !== null);
  }

  /** Board reads and edits for the agent routes (ADR-0023). */
  const boardAccess: BoardAccess = {
    async read(documentName, agent) {
      checkBytes(agent);
      const { ownerId } = agent.record;
      const loaded = hocuspocus.hocuspocus.documents.get(documentName);
      if (loaded) {
        const notes = listNotes(loaded);
        ownerBytes.charge(ownerId, notes.reduce((bytes, note) => bytes + note.text.length + NOTE_WEIGHT_BYTES, 0));
        return notes;
      }
      const state = await boards.fetch(documentName);
      if (!state) return [] as Note[];
      // Parallel reads all pass the first check while the store answers.
      checkBytes(agent);
      ownerBytes.charge(ownerId, state.byteLength);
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
      // An edit past the budget doesn't load the board either.
      checkBytes(agent);
      const connection = await hocuspocus.hocuspocus.openDirectConnection(documentName, { user: agentUser(agent) });
      try {
        const document = connection.document;
        if (!document) throw new Error("direct connection closed");
        return await applyAgentEdit(document, change, {
          isResetting: () => history.resetting.has(documentName),
          beforeCopy: () => checkBytes(agent),
          onCopy: (bytes) => ownerBytes.charge(agent.record.ownerId, bytes),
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
        closeAgent(connection, TOKEN_REVOKED);
      }
    }
  }

  /**
   * Checks the token and the membership behind every open connection and stream, and closes those that lost
   * their right (ADR-0099). A connection that joins meanwhile runs its own check. Throws AuthUnavailable.
   */
  async function checkAll(): Promise<void> {
    const tokenIds = new Set<string>();
    const boardsOf = new Map<string, Set<string>>();
    const add = (documentName: string, userId: string, tokenId?: string): void => {
      if (tokenId !== undefined) tokenIds.add(tokenId);
      boardsOf.set(userId, (boardsOf.get(userId) ?? new Set()).add(documentName));
    };
    for (const { documentName, ownerId, tokenId } of events.open()) add(documentName, ownerId, tokenId);
    for (const document of hocuspocus.hocuspocus.documents.values()) {
      for (const connection of document.getConnections()) {
        const user = (connection.context as { user?: ConnectionUser }).user;
        if (user) add(document.name, user.ownerId ?? user.userId, user.agentTokenId);
      }
    }
    for (const tokenId of tokenIds) if (!(await liveRecord(tokenId))) closeAgentConnections(tokenId);
    if (!members) return;
    for (const [userId, names] of boardsOf) {
      const kept = new Set(await boardsOfPerson(members, userId, [...names]));
      for (const name of names) if (!kept.has(name)) closeMember(name, userId);
    }
  }
  const boardRoutes: BoardRouteOptions = {
    secret: options.agentTokenSecret,
    allowedOrigins,
    logger,
    identify: identifyAgent,
    checkOwner: (agent, documentName) => checkMember(agent.record.ownerId, [documentName]),
    allowRequest: ({ record }) =>
      allowAgentRequest(record.id) && (record.ownerId === ANONYMOUS.userId || allowOwnerRequest(record.ownerId)),
    boards: boardAccess,
  };
  const events = createEventStreams({
    routes: boardRoutes,
    logger,
    isResetting: (documentName) => history.resetting.has(documentName),
    follow(documentName, agent) {
      const open = async () => {
        // A direct connection keeps the board loaded while the stream follows it.
        const connection = await hocuspocus.hocuspocus.openDirectConnection(documentName, { user: agentUser(agent) });
        if (!connection.document) throw new Error("direct connection closed");
        return { doc: connection.document, close: () => connection.disconnect() };
      };
      return followUnlessResetting(open, () => history.resetting.has(documentName));
    },
  });

  const hocuspocus = new Server({
    port: options.port,
    address: options.host ?? "127.0.0.1",
    websocketOptions: { maxPayload: maxBoardBytes + PAYLOAD_MARGIN_BYTES },
    quiet: true,
    debounce: DEBOUNCE_MS,
    maxDebounce: MAX_DEBOUNCE_MS,
    // The last person to leave stores the board at once, and it leaves memory (ADR-0098).
    unloadImmediately: true,
    extensions: [
      new Database({
        fetch: ({ documentName }) => boards.fetch(documentName),
        async store({ documentName, state }) {
          // A reset archives the old history, so an unload must not write it back over the new state.
          if (history.resetting.has(documentName)) return;
          await storeBoard(documentName, state);
          const document = hocuspocus.hocuspocus.documents.get(documentName);
          if (document) {
            history.afterStore(documentName, document, state.byteLength).catch((err: unknown) => {
              logger.error({ documentName, reason: err instanceof Error ? err.message : "unknown" }, "history check failed");
            });
          }
        },
      }),
    ],
    afterLoadDocument({ document }) {
      // Runs before any client or agent reaches the board, so the record is still the stored one (ADR-0092).
      history.retiredOf(document);
      return Promise.resolve();
    },
    beforeUnloadDocument({ documentName }) {
      // A reset may still fail, and only the live document holds the edits since the last store (ADR-0092).
      if (history.isStoring(documentName)) return Promise.reject(new Error("board resets"));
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
        checkBoards: (userId, boardIds) => checkMember(userId, boardIds.map((id) => `board:${id}`)),
        onRevoke: closeAgentConnections,
      });
      if (handled) return responseSent();
      const memberRoutes = { members, checkPerson: checkToken, allowedOrigins, allowChange: allowMemberChange, logger, onRemove: removeMember };
      if (await handleMemberRoute(request, response, memberRoutes)) return responseSent();
      const ticketRoute = {
        proximity: options.proximity,
        members,
        checkPerson: checkToken,
        allowedOrigins,
        allowRequest: allowSpaceTicket,
        logger,
      };
      if (await handleSpaceTicketRoute(request, response, ticketRoute)) return responseSent();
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
        const { user, readOnly } = await authorise(token, documentName);
        // Hocuspocus drops every document update from a read-only connection.
        if (readOnly) connectionConfig.readOnly = true;
        return { user };
      } catch (err) {
        const reason = err instanceof AuthUnavailable ? "auth-unavailable" : err instanceof BoardRefused ? err.reason : "unauthorised";
        logger.warn({ documentName, reason }, "refused");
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
    connected({ connection, documentName, socketId, context }) {
      const user = (context as { user?: ConnectionUser }).user;
      logger.info({ documentName, socketId, userId: user?.userId }, "connect");
      // A queued message may have closed the connection already. Then no close would end the session.
      if (!connection.document.hasConnection(connection)) return Promise.resolve();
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
        return Promise.resolve();
      }
      sessionOf(connection, socketId);
      if (user) void recheck(connection, user);
      return Promise.resolve();
    },
    onTokenSync({ connection, socketId, token }) {
      if (connection.document.hasConnection(connection)) sessionOf(connection, socketId).renew(token);
      return Promise.resolve();
    },
    onDisconnect({ documentName, socketId, clientsCount }) {
      logger.info({ documentName, socketId, clientsCount }, "disconnect");
      return Promise.resolve();
    },
  });

  const retry = setInterval(() => void storeUnstored().catch(logRetryFailure), options.storeRetryMs ?? STORE_RETRY_MS);
  retry.unref();
  let stopListening: (() => Promise<void>) | undefined;

  return {
    get port() {
      return hocuspocus.address.port;
    },
    async listen() {
      // Revokes and removals of other servers on the same database (ADR-0099).
      stopListening = await store?.listen?.({ onRevoke: closeAgentConnections, onRemove: closeMember, checkAll });
      await hocuspocus.listen();
    },
    historyResets: () => history.count(),
    openBoards: () => hocuspocus.hocuspocus.getDocumentsCount(),
    async destroy() {
      stopping = true;
      clearInterval(retry);
      await stopListening?.();
      events.closeAll();
      // A running reset may fail, and its live document then still needs a store (ADR-0092).
      await history.close();
      // The Hocuspocus stop unloads a board without a store when no store is due.
      await storeUnstored().catch(logRetryFailure);
      // A removal that hasn't reached the voice service gets a last try while the server stops (ADR-0103).
      await Promise.all([hocuspocus.destroy(), options.proximity?.close()]);
      return [...unstored];
    },
  };
}
