import pino from "pino";
import { z } from "zod";
import { createSyncServer } from "./server.ts";

const env = z.object({ PORT: z.coerce.number().int().min(0).max(65535).default(1234) }).parse(process.env);
const logger = pino();
const server = createSyncServer({ port: env.PORT, logger });

async function stop(signal: string): Promise<void> {
  logger.info({ signal }, "stopping");
  await server.destroy();
  process.exit(0);
}

process.on("SIGINT", () => void stop("SIGINT"));
process.on("SIGTERM", () => void stop("SIGTERM"));

await server.listen();
logger.info({ port: server.port }, "listening");
