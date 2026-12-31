/** The socket of one page: the join, the frames, the limits, and the end (ADR-0102). See `docs/live-protocol.md`. */
import type { Logger } from "pino";
import { CLOSE_CODES, type ClientFrame, type RefusedCode, type ServerFrame } from "proximity-model";
import { WebSocket, type RawData } from "ws";
import { closeAtExpiry } from "./expiry.ts";
import { MAX_FRAME_BYTES, parseFrame } from "./frames.ts";
import { createBucket, createWindowCap } from "./limits.ts";
import type { LiveSpaces, Peer } from "./spaces.ts";
import { Refusal, type Caller, type TokenCheck } from "./types.ts";

export interface LiveOptions {
  checkToken: TokenCheck;
  spaces: LiveSpaces;
  logger: Logger;
  now?: () => number;
  joinTimeoutMs?: number;
  /** The time between pings. A peer that missed one goes at the next, so a dead peer goes within twice this time. */
  pingMs?: number;
  /** The unread bytes that end a slow reader, on top of its own welcome. */
  maxBufferedBytes?: number;
  /** How long a restart waits for the pages and for the audio removals. */
  closeGraceMs?: number;
  /** How long a page that never joined may take to answer the close frame. */
  refusedGraceMs?: number;
  /** The same for a page that joined. It may have frames to read first. */
  joinedGraceMs?: number;
  framesPerSecond?: number;
  frameBurst?: number;
}

export interface Live {
  /** Takes a socket after a checked upgrade. */
  accept(socket: WebSocket, space: string, origin: string | undefined): void;
  /** Closes every socket with 1012. */
  close(): Promise<void>;
}

/** Frames that a page may send before its welcome. More than this breaks the protocol. */
const MAX_EARLY_FRAMES = 32;
const PONG = Buffer.from(JSON.stringify({ type: "pong" } satisfies ServerFrame));
const AUDIO_ASKS = 10;
const AUDIO_WINDOW_MS = 10_000;

interface Connection {
  end(code: number, reason: string): void;
  ping(): void;
}

const isTokenError = (error: unknown): error is Refusal => error instanceof Refusal && error.status !== 503;

const byteLength = (data: RawData): number => (Array.isArray(data) ? data.reduce((sum, part) => sum + part.length, 0) : data.byteLength);

const asText = (data: RawData): string => {
  if (Array.isArray(data)) return Buffer.concat(data).toString();
  return (Buffer.isBuffer(data) ? data : Buffer.from(data)).toString();
};

export function createLive(options: LiveOptions): Live {
  const { checkToken, spaces, logger, now = Date.now, joinTimeoutMs = 10_000, pingMs = 30_000 } = options;
  const { maxBufferedBytes = 1024 * 1024, closeGraceMs = 3000, framesPerSecond = 60, frameBurst = 240 } = options;
  const { refusedGraceMs = 1000, joinedGraceMs = 5000 } = options;
  const sockets = new Map<WebSocket, Connection>();
  let closing = false;

  const accept = (socket: WebSocket, space: string, origin: string | undefined) => {
    // Without a listener, one bad frame would crash the process. This one also covers a socket that never gets in.
    socket.on("error", () => undefined);
    if (closing) return socket.close(CLOSE_CODES.restart, "restart");
    if (socket.readyState !== WebSocket.OPEN) return undefined;

    let ended = false;
    let checking = false;
    let peer: Peer | undefined;
    let tokenEnds = 0;
    let answered = true;
    let maxUnread = maxBufferedBytes;
    let cancelExpiry = () => {};
    let cutOff: NodeJS.Timeout | undefined;
    const early: ClientFrame[] = [];
    const allowFrame = createBucket(framesPerSecond, frameBurst, now);
    const audioAsks = createWindowCap(now);

    const end = (code: number, reason: string) => {
      if (ended) return;
      ended = true;
      clearTimeout(joinTimer);
      cancelExpiry();
      socket.close(code, reason);
      if (socket.readyState !== WebSocket.CLOSED) {
        // The library waits 30 seconds for the answer, and a silent client would hold its place that long.
        cutOff = setTimeout(() => socket.terminate(), peer ? joinedGraceMs : refusedGraceMs);
        cutOff.unref();
      }
      if (peer) spaces.leave(peer);
      logger.info({ app: peer?.app.id, space, peerId: peer?.person.peerId, code }, "socket-ended");
    };
    const joinTimer = setTimeout(() => end(CLOSE_CODES.joinTimeout, "join"), joinTimeoutMs);
    joinTimer.unref();

    const send = (frame: Buffer) => {
      if (ended || socket.readyState !== WebSocket.OPEN) return;
      if (socket.bufferedAmount > maxUnread) {
        // The end tells the others, so it waits until the current round of sends is done.
        queueMicrotask(() => end(CLOSE_CODES.tryLater, "slow"));
        return;
      }
      // A large welcome is not the reader's fault, so the limit starts after it.
      if (!peer) maxUnread += frame.length;
      socket.send(frame, { binary: false });
    };

    const refuse = (code: RefusedCode | undefined, ref?: string) => {
      if (!code) return;
      const frame: ServerFrame = { type: "refused", code, ref };
      send(Buffer.from(JSON.stringify(frame)));
    };

    const expireAt = (time: number) => {
      tokenEnds = Math.max(tokenEnds, time);
      cancelExpiry();
      cancelExpiry = closeAtExpiry(tokenEnds, () => end(CLOSE_CODES.badToken, "expired"), now);
    };

    const checkFailed = (error: unknown) => {
      // A message could quote the token, so the log holds the kind of error only.
      if (!(error instanceof Refusal)) logger.error({ space, error: error instanceof Error ? error.name : "unknown" }, "join-failed");
      if (!isTokenError(error)) end(CLOSE_CODES.tryLater, "auth");
      else if (error.status === 403) end(CLOSE_CODES.refused, "app");
      else end(CLOSE_CODES.badToken, "token");
    };

    const join = async (frame: ClientFrame & { type: "join" }) => {
      const attempt = spaces.attempt(space);
      try {
        const caller = await checkToken(frame.accessToken);
        // The page may have gone, or the timer may have fired, while the check ran.
        if (ended || socket.readyState !== WebSocket.OPEN) return;
        if (caller.role !== "person") return end(CLOSE_CODES.refused, "app");
        if (origin !== undefined && !caller.app.origins.includes(origin)) return end(CLOSE_CODES.refused, "origin");
        // An expired token must not use up a ticket.
        if (caller.expiresAt <= now()) return end(CLOSE_CODES.badToken, "expired");
        const joined = spaces.join(attempt, caller, { send, close: end }, frame);
        if ("code" in joined) return end(joined.code, joined.reason);
        peer = joined;
        clearTimeout(joinTimer);
        expireAt(caller.expiresAt);
        logger.info({ app: joined.app.id, space, peerId: joined.person.peerId }, "peer-joined");
        for (const waiting of early.splice(0)) handle(joined, waiting);
      } catch (error) {
        checkFailed(error);
      } finally {
        spaces.settle(attempt);
      }
    };

    const renew = async (joined: Peer, accessToken: string) => {
      let caller: Caller;
      try {
        caller = await checkToken(accessToken);
      } catch (error) {
        // The old token still counts until it ends, so an outage of the sign-in closes nothing yet.
        if (isTokenError(error)) end(CLOSE_CODES.badToken, "token");
        return;
      }
      if (ended) return;
      const same = caller.role === "person" && caller.userId === joined.person.userId && caller.app.id === joined.app.id;
      if (same) expireAt(caller.expiresAt);
      else end(CLOSE_CODES.badToken, "token");
    };

    const allowAudio = () => audioAsks.allow("audio", AUDIO_ASKS, AUDIO_WINDOW_MS);

    const handle = (joined: Peer, frame: ClientFrame) => {
      if (ended) return;
      switch (frame.type) {
        case "join":
          return end(CLOSE_CODES.badFrame, "frame");
        case "token":
          return void renew(joined, frame.accessToken);
        case "move":
          return spaces.move(joined, frame.position, frame.facing);
        case "voice":
          // Leaving voice always works, because a person who goes quiet must be sure of it.
          if (frame.state !== "off" && !allowAudio()) return refuse("rate-limited");
          return refuse(spaces.setVoice(joined, frame.state));
        case "audio":
          return refuse(allowAudio() ? spaces.renewAudio(joined) : "rate-limited");
        case "ping":
          return send(PONG);
        case "say":
          return refuse(spaces.say(joined, frame.text, frame.ref, frame.position), frame.ref);
      }
    };

    socket.on("message", (data, isBinary) => {
      if (ended) return;
      if (!allowFrame()) return end(CLOSE_CODES.badFrame, "too-many-frames");
      const frame = isBinary || byteLength(data) > MAX_FRAME_BYTES ? undefined : parseFrame(asText(data));
      if (!frame) return end(CLOSE_CODES.badFrame, "frame");
      if (peer) return handle(peer, frame);
      if (!checking) {
        if (frame.type !== "join") return end(CLOSE_CODES.badFrame, "frame");
        checking = true;
        return void join(frame);
      }
      if (early.length >= MAX_EARLY_FRAMES) return end(CLOSE_CODES.badFrame, "too-many-frames");
      early.push(frame);
    });
    socket.on("pong", () => (answered = true));
    // The library has sent its own close code by now, such as 1009. This only frees the place.
    socket.on("error", () => end(CLOSE_CODES.badFrame, "frame"));
    socket.on("close", (code) => {
      clearTimeout(cutOff);
      sockets.delete(socket);
      end(code, "");
    });

    sockets.set(socket, {
      end,
      ping() {
        if (!answered) return socket.terminate();
        answered = false;
        if (socket.readyState === WebSocket.OPEN) socket.ping();
      },
    });
  };

  const pinger = setInterval(() => {
    for (const connection of sockets.values()) connection.ping();
  }, pingMs);
  pinger.unref();

  return {
    accept,
    async close() {
      closing = true;
      clearInterval(pinger);
      const open = [...sockets];
      const gone = Promise.all(open.map(([socket]) => new Promise((resolve) => socket.once("close", resolve))));
      // Every socket starts to close first, so no page gets a `left` frame for each of the others.
      for (const [socket] of open) socket.close(CLOSE_CODES.restart, "restart");
      for (const [, connection] of open) connection.end(CLOSE_CODES.restart, "restart");
      let timer: NodeJS.Timeout | undefined;
      const limit = new Promise((resolve) => (timer = setTimeout(resolve, closeGraceMs)));
      await Promise.race([Promise.all([gone, spaces.close()]), limit]);
      clearTimeout(timer);
      for (const socket of sockets.keys()) socket.terminate();
    },
  };
}
