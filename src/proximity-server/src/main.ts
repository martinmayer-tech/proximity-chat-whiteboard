import pino from "pino";
import { faultOf } from "./http.ts";
import type { ProximityServer } from "./server.ts";
import { buildService, stopOnce } from "./startup.ts";

const logger = pino();
let server: ProximityServer | undefined;

const stop = stopOnce(async (signal) => {
  logger.info({ signal }, "stopping");
  await server?.close();
  process.exit(0);
});

function fail(err: unknown): never {
  logger.error({ fault: faultOf(err) }, "error");
  process.exit(1);
}

process.on("SIGINT", () => void stop("SIGINT"));
process.on("SIGTERM", () => void stop("SIGTERM"));
process.on("uncaughtException", fail);
process.on("unhandledRejection", fail);

try {
  const built = await buildService(process.env, logger);
  await built.listen();
  server = built;
  logger.info({ port: server.port }, "listening");
} catch (err) {
  // These errors name a setting, a field of the file, or the address in use, and never a secret.
  logger.error({ reason: err instanceof Error ? err.message : "unknown" }, "startup refused");
  process.exit(1);
}
