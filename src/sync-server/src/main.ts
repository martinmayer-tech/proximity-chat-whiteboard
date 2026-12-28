import pino from "pino";
import { createProximityClient } from "./proximity.ts";
import { createSyncServer } from "./server.ts";
import { allowedOriginsFrom, authSettings, historyOverrides, proximitySettings, stopOnce } from "./startup.ts";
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
const allowedOrigins = allowedOriginsFrom(env);

let store: BoardStore | undefined;
let server: ReturnType<typeof createSyncServer> | undefined;

const stop = stopOnce(async (signal) => {
  logger.info({ signal }, "stopping");
  // Destroy stores every open board before the pool closes.
  const unstored = (await server?.destroy()) ?? [];
  await store?.close();
  process.exit(exitCodeAfterStop(unstored, logger));
});

function fail(err: unknown): never {
  logger.error({ err }, "error");
  process.exit(1);
}

process.on("SIGINT", () => void stop("SIGINT"));
process.on("SIGTERM", () => void stop("SIGTERM"));
process.on("uncaughtException", fail);
process.on("unhandledRejection", fail);

try {
  const auth = authSettings(env, logger);
  if (env.DATABASE_URL) {
    const databaseHost = new URL(env.DATABASE_URL).host;
    store = await openBoardStore(env.DATABASE_URL, logger);
    logger.info({ databaseHost }, "database ready");
  } else {
    logger.warn("DATABASE_URL is unset, so boards live only in memory");
  }
  const proximity = proximitySettings(env);
  server = createSyncServer({
    port: env.PORT,
    host: env.HOST,
    logger,
    auth,
    ...(allowedOrigins ? { allowedOrigins } : {}),
    ...(store ? { store } : {}),
    agentTokenSecret: env.AGENT_TOKEN_SECRET,
    history: historyOverrides(env),
    proximity: proximity && createProximityClient({ ...proximity, logger }),
  });
  logger.info({ agentTokens: env.AGENT_TOKEN_SECRET ? "on" : "off" }, "agent tokens");
  logger.info({ spaceTickets: proximity ? "on" : "off" }, "space tickets");
  await server.listen();
  logger.info({ port: server.port }, "listening");
} catch (err) {
  fail(err);
}
