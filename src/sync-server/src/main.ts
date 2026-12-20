import pino from "pino";
import { createSyncServer } from "./server.ts";
import type { HistorySettings } from "./history.ts";
import { oidcJwksUrl, type AuthSettings } from "./auth.ts";
import { readSettings, type Settings } from "./settings.ts";
import { openBoardStore, type BoardStore } from "./storage.ts";
import { exitCodeAfterStop } from "./stop.ts";

const logger = pino();
const env = loadSettings();

/** Stops startup with one log line that names each bad setting (ADR-0035). */
function loadSettings(): Settings {
  try {
    return readSettings(process.env);
  } catch (err) {
    logger.error({ reason: err instanceof Error ? err.message : "invalid settings" }, "settings refused");
    process.exit(1);
  }
}
/** History reset settings from the environment. Unset variables keep the defaults (ADR-0078). */
function historyOverrides(): Partial<HistorySettings> {
  const overrides: Partial<HistorySettings> = {};
  if (env.HISTORY_RATIO !== undefined) overrides.ratio = env.HISTORY_RATIO;
  if (env.HISTORY_FORCE_RATIO !== undefined) overrides.forceRatio = env.HISTORY_FORCE_RATIO;
  if (env.HISTORY_MIN_BYTES !== undefined) overrides.minBytes = env.HISTORY_MIN_BYTES;
  if (env.HISTORY_QUIET_MS !== undefined) overrides.quietMs = env.HISTORY_QUIET_MS;
  return overrides;
}
const allowedOrigins = env.ALLOWED_ORIGINS?.split(",").map((origin) => origin.trim()).filter(Boolean);

let store: BoardStore | undefined;
let server: ReturnType<typeof createSyncServer> | undefined;

async function stop(signal: string): Promise<void> {
  logger.info({ signal }, "stopping");
  // Destroy stores every open board before the pool closes.
  const unstored = (await server?.destroy()) ?? [];
  await store?.close();
  process.exit(exitCodeAfterStop(unstored, logger));
}

function fail(err: unknown): never {
  logger.error({ err }, "error");
  process.exit(1);
}

process.on("SIGINT", () => void stop("SIGINT"));
process.on("SIGTERM", () => void stop("SIGTERM"));
process.on("uncaughtException", fail);
process.on("unhandledRejection", fail);

/**
 * Fails closed: no issuer and no explicit AUTH_DISABLED=true stops startup (ADR-0007).
 * An explicit AUTH_DISABLED=true wins over OIDC_ISSUER, so one variable can open a stack for a smoke check.
 */
function authSettings(): AuthSettings {
  if (env.AUTH_DISABLED === "true") {
    logger.warn("AUTH_DISABLED is true, so any client can open any board");
    return { disabled: true };
  }
  if (env.OIDC_ISSUER) {
    logger.info({ issuer: env.OIDC_ISSUER }, "token checks on");
    return {
      issuer: env.OIDC_ISSUER,
      audience: env.OIDC_AUDIENCE,
      jwksUrl: env.OIDC_JWKS_URL ?? oidcJwksUrl(env.OIDC_ISSUER),
    };
  }
  throw new Error("set OIDC_ISSUER, or AUTH_DISABLED=true for local development");
}

try {
  const auth = authSettings();
  if (env.DATABASE_URL) {
    const databaseHost = new URL(env.DATABASE_URL).host;
    store = await openBoardStore(env.DATABASE_URL, logger);
    logger.info({ databaseHost }, "database ready");
  } else {
    logger.warn("DATABASE_URL is unset, so boards live only in memory");
  }
  server = createSyncServer({
    port: env.PORT,
    host: env.HOST,
    logger,
    auth,
    ...(allowedOrigins ? { allowedOrigins } : {}),
    ...(store ? { store } : {}),
    agentTokenSecret: env.AGENT_TOKEN_SECRET,
    history: historyOverrides(),
    turn: env.TURN_SECRET && env.TURN_URLS ? { secret: env.TURN_SECRET, urls: env.TURN_URLS, ttlSeconds: env.TURN_TTL_SECONDS } : undefined,
  });
  logger.info({ agentTokens: env.AGENT_TOKEN_SECRET ? "on" : "off" }, "agent tokens");
  logger.info({ turnCredentials: env.TURN_SECRET ? "on" : "off" }, "turn credentials");
  await server.listen();
  logger.info({ port: server.port }, "listening");
} catch (err) {
  fail(err);
}
