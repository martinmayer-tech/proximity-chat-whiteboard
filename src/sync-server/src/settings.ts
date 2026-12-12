import { z } from "zod";
import { MIN_SECRET_LENGTH } from "./agent-tokens.ts";

/** Compose and Docker pass an unset host variable as an empty string, so blank means unset (ADR-0035). */
const blank = <T extends z.ZodType>(schema: T) => z.preprocess((value) => (value === "" ? undefined : value), schema);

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
  OIDC_ISSUER: blank(z.url().optional()),
  OIDC_AUDIENCE: blank(z.string().min(1).default("sync-server")),
  OIDC_JWKS_URL: blank(z.url().optional()),
  AUTH_DISABLED: blank(z.enum(["true", "false"]).default("false")),
  // Signs agent tokens (ADR-0022). Unset turns agent tokens off.
  AGENT_TOKEN_SECRET: blank(z.string().min(MIN_SECRET_LENGTH).max(512).optional()),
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
