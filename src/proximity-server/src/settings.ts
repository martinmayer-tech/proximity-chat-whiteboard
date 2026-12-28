import { z } from "zod";
import type { AudioSettings } from "./audio.ts";
import type { OidcSettings } from "./auth.ts";

/** Compose and Docker pass an unset host variable as an empty string, so blank means unset. */
const blank = <T extends z.ZodType>(schema: T) => z.preprocess((value) => (value === "" ? undefined : value), schema);

/** An http or https URL. A bare host such as `localhost:8080/realms/x` passes `z.url()` but never fetches. */
const webUrl = z.url({ protocol: /^https?$/ });

const LIVEKIT_NAMES = ["LIVEKIT_API_URL", "LIVEKIT_PUBLIC_URL", "LIVEKIT_API_KEY", "LIVEKIT_API_SECRET"] as const;

const schema = z.object({
  PORT: blank(z.string().regex(/^\d{1,5}$/).transform(Number).pipe(z.number().max(65535)).default(1300)),
  HOST: blank(z.string().default("127.0.0.1")),
  // Drops a trailing slash, so the key URL starts from one form.
  OIDC_ISSUER: blank(webUrl.transform((value) => value.replace(/\/+$/, ""))),
  OIDC_AUDIENCE: blank(z.string().default("proximity-chat")),
  OIDC_JWKS_URL: blank(webUrl.optional()),
  APPS_FILE: blank(z.string()),
  // Off by default, because without a proxy the client writes X-Forwarded-For itself.
  TRUST_PROXY: blank(z.enum(["true", "false"]).default("false").transform((value) => value === "true")),
  LIVEKIT_API_URL: blank(webUrl.optional()),
  LIVEKIT_PUBLIC_URL: blank(z.url({ protocol: /^wss?$/ }).optional()),
  LIVEKIT_API_KEY: blank(z.string().optional()),
  // LiveKit refuses a shorter secret, so the service stops at startup instead of at the first call.
  LIVEKIT_API_SECRET: blank(z.string().min(32).optional()),
});

export type Settings = z.infer<typeof schema>;

/** A setting that fails its check. The message names each bad setting and never its value. */
export class SettingsError extends Error {
  constructor(names: string[]) {
    super(`invalid settings: ${names.join(", ")}`);
    this.name = "SettingsError";
  }
}

/** Reads and checks the settings from an environment. There is no mode without sign-in (ADR-0102). */
export function readSettings(env: Record<string, string | undefined>): Settings {
  const result = schema.safeParse(env);
  if (!result.success) throw new SettingsError([...new Set(result.error.issues.map((issue) => String(issue.path[0])))]);
  // Half a set of LiveKit settings is a mistake, so it stops startup instead of turning voice off.
  const missing = LIVEKIT_NAMES.filter((name) => result.data[name] === undefined);
  if (missing.length > 0 && missing.length < LIVEKIT_NAMES.length) throw new SettingsError(missing);
  return result.data;
}

export function oidcSettings(env: Settings): OidcSettings {
  return {
    issuer: env.OIDC_ISSUER,
    audience: env.OIDC_AUDIENCE,
    jwksUrl: env.OIDC_JWKS_URL ?? `${env.OIDC_ISSUER}/protocol/openid-connect/certs`,
  };
}

/** Gives `undefined` with no LiveKit, which leaves text and positions without voice. */
export function audioSettings(env: Settings): Omit<AudioSettings, "logger"> | undefined {
  const { LIVEKIT_API_URL: apiUrl, LIVEKIT_PUBLIC_URL: publicUrl, LIVEKIT_API_KEY: apiKey, LIVEKIT_API_SECRET: apiSecret } = env;
  return apiUrl && publicUrl && apiKey && apiSecret ? { apiUrl, publicUrl, apiKey, apiSecret } : undefined;
}
