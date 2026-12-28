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
  // Signs agent tokens (ADR-0022). Unset turns agent tokens off.
  AGENT_TOKEN_SECRET: blank(z.string().min(MIN_SECRET_LENGTH).max(512).optional()),
  // Where the backend account of the voice service gets its token (ADR-0103).
  OIDC_TOKEN_URL: blank(webUrl.optional()),
  // The voice service (ADR-0103). Both unset leave boards without voice.
  PROXIMITY_URL: blank(webUrl.transform((value) => value.replace(/\/+$/, "")).optional()),
  PROXIMITY_CLIENT_ID: blank(z.string().max(256).default("whiteboard-backend")),
  PROXIMITY_CLIENT_SECRET: blank(z.string().max(512).optional()),
  // Board history reset (ADR-0078). Unset keeps the defaults in history.ts.
  HISTORY_RATIO: blank(z.coerce.number().min(1).max(1000).optional()),
  HISTORY_FORCE_RATIO: blank(z.coerce.number().min(1).max(1000).optional()),
  HISTORY_MIN_BYTES: blank(z.coerce.number().int().min(0).max(64 * 1024 * 1024).optional()),
  HISTORY_QUIET_MS: blank(z.coerce.number().int().min(0).max(600_000).optional()),
})
  // Half a pair is a mistake. With auth off nobody gets a ticket, so the pair doesn't matter.
  .superRefine((value, context) => {
    if (value.AUTH_DISABLED === "true" || (value.PROXIMITY_URL === undefined) === (value.PROXIMITY_CLIENT_SECRET === undefined)) return;
    const missing = value.PROXIMITY_URL === undefined ? "PROXIMITY_URL" : "PROXIMITY_CLIENT_SECRET";
    context.addIssue({ code: "custom", message: "PROXIMITY_URL and PROXIMITY_CLIENT_SECRET go together", path: [missing] });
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
