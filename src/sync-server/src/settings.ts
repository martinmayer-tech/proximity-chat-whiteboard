import { z } from "zod";
import { MIN_SECRET_LENGTH } from "./agent-tokens.ts";

/** Compose and Docker pass an unset host variable as an empty string, so blank means unset (ADR-0035). */
const blank = <T extends z.ZodType>(schema: T) => z.preprocess((value) => (value === "" ? undefined : value), schema);

/** An http or https URL. A bare host such as `localhost:8080/realms/x` passes `z.url()` but never fetches. */
const webUrl = z.url({ protocol: /^https?$/ });

const schema = z.object({
  PORT: blank(z.coerce.number().int().min(0).max(65535).default(1234)),
  HOST: blank(z.string().default("127.0.0.1")),
  ALLOWED_ORIGINS: blank(z.string().optional()),
  DATABASE_URL: blank(
    z
      .string()
      .max(2048)
      .refine((value) => /^postgres(ql)?:\/\//.test(value), "DATABASE_URL must use postgres: or postgresql:")
      .optional(),
  ),
  // Drops a trailing slash, so the key URL and the `iss` check start from one form (ADR-0035).
  OIDC_ISSUER: blank(webUrl.transform((value) => value.replace(/\/+$/, "")).optional()),
  OIDC_AUDIENCE: blank(z.string().min(1).default("sync-server")),
  OIDC_JWKS_URL: blank(webUrl.optional()),
  AUTH_DISABLED: blank(z.enum(["true", "false"]).default("false")),
  // Allows TURN credentials with auth off, for the relay test suite only (ADR-0083).
  TURN_WITHOUT_AUTH: blank(z.enum(["true", "false"]).default("false")),
  // Signs agent tokens (ADR-0022). Unset turns agent tokens off.
  AGENT_TOKEN_SECRET: blank(z.string().min(MIN_SECRET_LENGTH).max(512).optional()),
  // Signs short-lived TURN credentials, shared with coturn `use-auth-secret` (ADR-0069). Unset turns the route off.
  TURN_SECRET: blank(z.string().min(MIN_SECRET_LENGTH).max(512).optional()),
  TURN_URLS: blank(
    z
      .string()
      .transform((value) => value.split(",").map((url) => url.trim()).filter(Boolean))
      .pipe(z.array(z.string().max(512).regex(/^turns?:/)).min(1))
      .optional(),
  ),
  TURN_TTL_SECONDS: blank(z.coerce.number().int().min(60).max(86400).default(3600)),
  // Board history reset (ADR-0078). Unset keeps the defaults in history.ts.
  HISTORY_RATIO: blank(z.coerce.number().min(1).max(1000).optional()),
  HISTORY_FORCE_RATIO: blank(z.coerce.number().min(1).max(1000).optional()),
  HISTORY_MIN_BYTES: blank(z.coerce.number().int().min(0).max(64 * 1024 * 1024).optional()),
  HISTORY_QUIET_MS: blank(z.coerce.number().int().min(0).max(600_000).optional()),
})
  .refine((value) => !value.TURN_SECRET || value.TURN_URLS, { message: "TURN_SECRET needs TURN_URLS", path: ["TURN_URLS"] })
  // With auth off, anyone could take relay credentials, so the pair needs an explicit opt-in (ADR-0083).
  .refine((value) => value.AUTH_DISABLED !== "true" || !value.TURN_SECRET || value.TURN_WITHOUT_AUTH === "true", {
    message: "AUTH_DISABLED with TURN_SECRET needs TURN_WITHOUT_AUTH=true",
    path: ["TURN_WITHOUT_AUTH"],
  });

export type Settings = z.infer<typeof schema>;

/** A setting that fails its check. The message names each bad setting and never its value. */
export class SettingsError extends Error {
  constructor(names: string[]) {
    super(`invalid settings: ${names.join(", ")}`);
    this.name = "SettingsError";
  }
}

/** Reads and checks the server settings from an environment. */
export function readSettings(env: Record<string, string | undefined>): Settings {
  const result = schema.safeParse(env);
  if (!result.success) throw new SettingsError([...new Set(result.error.issues.map((issue) => String(issue.path[0])))]);
  return result.data;
}
