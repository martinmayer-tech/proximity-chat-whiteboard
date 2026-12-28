import { setTimeout as delay } from "node:timers/promises";
import type { Logger } from "pino";
import { z } from "zod";

/** The PostgreSQL channel that carries revokes and removals to every server (ADR-0099). */
export const REVOCATION_CHANNEL = "board_access";
export const PING_MS = 30_000;
const FIRST_RETRY_MS = 250;
export const MAX_RETRY_MS = 5000;
/** A dead link never answers the goodbye, so the stop doesn't wait longer. */
const END_MS = 1000;

const notice = z.union([z.object({ tokenId: z.uuid() }).strict(), z.object({ board: z.string(), userId: z.string() }).strict()]);

export interface RevocationHandlers {
  onRevoke(tokenId: string): void;
  onRemove(board: string, userId: string): void;
  /** Checks every open connection against the tables. PostgreSQL keeps no notice for a listener that is away. */
  checkAll(): Promise<void>;
}

/** The part of a `pg` client that the listener uses. */
export interface ListenClient {
  connect(): Promise<unknown>;
  query(sql: string): Promise<unknown>;
  end(): Promise<void>;
  on(event: "error", listener: (err: Error) => void): unknown;
  on(event: "end", listener: () => void): unknown;
  on(event: "notification", listener: (message: { payload?: string | undefined }) => void): unknown;
}

export interface ListenOptions {
  createClient(): ListenClient;
  handlers: RevocationHandlers;
  logger: Logger;
}

function parseNotice(payload: string | undefined): z.infer<typeof notice> | undefined {
  try {
    return notice.parse(JSON.parse(payload ?? ""));
  } catch {
    return undefined;
  }
}

/**
 * Listens for revokes and removals, and connects again after a lost link (ADR-0099). Resolves after the first
 * try, also a failed one, so an outage never keeps the server from starting. The result stops the listener.
 */
export async function listenForRevocations(options: ListenOptions): Promise<() => Promise<void>> {
  const { handlers, logger } = options;
  let stopped = false;
  let failures = 0;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let closeLink: () => Promise<void> = () => Promise.resolve();

  function receive(payload: string | undefined): void {
    const message = parseNotice(payload);
    if (!message) logger.warn("bad revocation notice");
    else if ("tokenId" in message) handlers.onRevoke(message.tokenId);
    else handlers.onRemove(message.board, message.userId);
  }

  async function open(): Promise<void> {
    const client = options.createClient();
    let closed = false;
    const ping = setInterval(() => void client.query("SELECT 1").catch(fail), PING_MS);
    ping.unref();
    const close = async (): Promise<void> => {
      if (closed) return;
      closed = true;
      clearInterval(ping);
      await Promise.race([client.end().catch(() => undefined), delay(END_MS, undefined, { ref: false })]);
    };
    function fail(err: unknown): void {
      lose(err instanceof Error ? err.message : "unknown");
    }
    const lose = (reason: string): void => {
      if (closed || stopped) return;
      void close();
      logger.warn({ reason }, "revocation listener lost");
      retry = setTimeout(() => void open(), Math.min(FIRST_RETRY_MS * 2 ** failures, MAX_RETRY_MS));
      retry.unref();
      failures += 1;
    };
    closeLink = close;
    client.on("error", fail);
    client.on("end", () => lose("connection ended"));
    client.on("notification", ({ payload }) => receive(payload));
    try {
      await client.connect();
      if (closed) return;
      await client.query(`LISTEN ${REVOCATION_CHANNEL}`);
      // Listen first, so a revoke during the check still arrives.
      await handlers.checkAll();
    } catch (err) {
      return fail(err);
    }
    if (closed) return;
    failures = 0;
    logger.info("revocation listener ready");
  }

  await open();
  return async () => {
    stopped = true;
    clearTimeout(retry);
    await closeLink();
  };
}
