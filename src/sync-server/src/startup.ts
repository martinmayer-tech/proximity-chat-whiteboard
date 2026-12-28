/**
 * Pure startup steps that turn parsed settings into server options.
 * main.ts calls them in order, so tests can cover each branch.
 * Auth fails closed without an issuer (ADR-0007).
 * These steps live apart from main.ts so tests can import them (ADR-0087).
 */
import type { Logger } from "pino";
import { oidcJwksUrl, type AuthSettings } from "./auth.ts";
import type { HistorySettings } from "./history.ts";
import type { ProximitySettings } from "./proximity.ts";
import type { Settings } from "./settings.ts";

/**
 * Fails closed: no issuer and no explicit AUTH_DISABLED=true stops startup (ADR-0007).
 * An explicit AUTH_DISABLED=true wins over OIDC_ISSUER, so one variable can open a stack for a smoke check.
 */
export function authSettings(env: Settings, logger: Logger): AuthSettings {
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

/** History reset settings from the environment. Unset variables keep the defaults (ADR-0078). */
export function historyOverrides(env: Settings): Partial<HistorySettings> {
  const overrides: Partial<HistorySettings> = {};
  if (env.HISTORY_RATIO !== undefined) overrides.ratio = env.HISTORY_RATIO;
  if (env.HISTORY_FORCE_RATIO !== undefined) overrides.forceRatio = env.HISTORY_FORCE_RATIO;
  if (env.HISTORY_MIN_BYTES !== undefined) overrides.minBytes = env.HISTORY_MIN_BYTES;
  if (env.HISTORY_QUIET_MS !== undefined) overrides.quietMs = env.HISTORY_QUIET_MS;
  return overrides;
}

/** Splits ALLOWED_ORIGINS on commas. Blank entries drop out. */
export function allowedOriginsFrom(env: Settings): string[] | undefined {
  return env.ALLOWED_ORIGINS?.split(",").map((origin) => origin.trim()).filter(Boolean);
}

/** The voice service needs its URL, its secret, and sign-in. Without them, the ticket route is off (ADR-0103). */
export function proximitySettings(env: Settings): ProximitySettings | undefined {
  if (env.AUTH_DISABLED === "true" || !env.OIDC_ISSUER || !env.PROXIMITY_URL || !env.PROXIMITY_CLIENT_SECRET) return undefined;
  return {
    url: env.PROXIMITY_URL,
    tokenUrl: env.OIDC_TOKEN_URL ?? `${env.OIDC_ISSUER}/protocol/openid-connect/token`,
    clientId: env.PROXIMITY_CLIENT_ID,
    clientSecret: env.PROXIMITY_CLIENT_SECRET,
  };
}

/** Wraps a stop, so a second signal waits for the first stop instead of running it again (ADR-0092). */
export function stopOnce(stop: (signal: string) => Promise<void>): (signal: string) => Promise<void> {
  let stopping: Promise<void> | undefined;
  return (signal) => (stopping ??= stop(signal));
}
