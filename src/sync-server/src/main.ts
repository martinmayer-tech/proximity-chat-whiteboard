import pino from "pino";
import { z } from "zod";
import { createSyncServer } from "./server.ts";
import { openBoardStore, type BoardStore } from "./storage.ts";

const env = z
  .object({
    PORT: z.coerce.number().int().min(0).max(65535).default(1234),
    HOST: z.string().default("127.0.0.1"),
    ALLOWED_ORIGINS: z.string().optional(),
    DATABASE_URL: z
      .string()
      .max(2048)
      .refine((value) => /^postgres(ql)?:\/\//.test(value), "DATABASE_URL must use postgres: or postgresql:")
      .optional(),
  })
  .parse(process.env);
const logger = pino();
const allowedOrigins = env.ALLOWED_ORIGINS?.split(",").map((origin) => origin.trim()).filter(Boolean);

let store: BoardStore | undefined;
let server: ReturnType<typeof createSyncServer> | undefined;

async function stop(signal: string): Promise<void> {
  logger.info({ signal }, "stopping");
  // Destroy stores every open board before the pool closes.
  await server?.destroy();
  await store?.close();
  process.exit(0);
}

function fail(err: unknown): never {
  logger.error({ err }, "error");
  process.exit(1);
}

process.on("SIGINT", () => void stop("SIGINT"));
process.on("SIGTERM", () => void stop("SIGTERM"));
process.on("uncaughtException", fail);
process.on("unhandledRejection", fail);

try {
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
    ...(allowedOrigins ? { allowedOrigins } : {}),
    ...(store ? { store } : {}),
  });
  await server.listen();
  logger.info({ port: server.port }, "listening");
} catch (err) {
  fail(err);
}
