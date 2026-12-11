import pino from "pino";
import { z } from "zod";
import { createSyncServer } from "./server.ts";

const env = z
  .object({
    PORT: z.coerce.number().int().min(0).max(65535).default(1234),
    HOST: z.string().default("127.0.0.1"),
    ALLOWED_ORIGINS: z.string().optional(),
  })
  .parse(process.env);
const logger = pino();
const allowedOrigins = env.ALLOWED_ORIGINS?.split(",").map((origin) => origin.trim()).filter(Boolean);
const server = createSyncServer({
  port: env.PORT,
  host: env.HOST,
  logger,
  ...(allowedOrigins ? { allowedOrigins } : {}),
});

async function stop(signal: string): Promise<void> {
  logger.info({ signal }, "stopping");
  await server.destroy();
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
  await server.listen();
  logger.info({ port: server.port }, "listening");
} catch (err) {
  fail(err);
}
