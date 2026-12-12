import pino from "pino";
import { z } from "zod";
import { createSyncServer } from "./server.ts";
import { MIN_SECRET_LENGTH } from "./agent-tokens.ts";
import { oidcJwksUrl, type AuthSettings } from "./auth.ts";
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
    OIDC_ISSUER: z.url().optional(),
    OIDC_AUDIENCE: z.string().min(1).default("sync-server"),
    OIDC_JWKS_URL: z.url().optional(),
    AUTH_DISABLED: z.enum(["true", "false"]).default("false"),
    // Signs agent tokens (ADR-0022). Unset turns agent tokens off.
    // Compose passes an empty value when the host leaves it unset, so empty means unset.
    AGENT_TOKEN_SECRET: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.string().min(MIN_SECRET_LENGTH).max(512).optional(),
    ),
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
  });
  logger.info({ agentTokens: env.AGENT_TOKEN_SECRET ? "on" : "off" }, "agent tokens");
  await server.listen();
  logger.info({ port: server.port }, "listening");
} catch (err) {
  fail(err);
}
