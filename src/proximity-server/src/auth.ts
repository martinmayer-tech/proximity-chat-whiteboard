import { createRemoteJWKSet, errors, jwtVerify, type JWTPayload } from "jose";
import { Refusal, type App, type Caller, type TokenCheck } from "./types.ts";

export interface OidcSettings {
  issuer: string;
  audience: string;
  /** Where to fetch the realm keys. A container may reach Keycloak at another host than the issuer. */
  jwksUrl: string;
}

const MAX_TOKEN_LENGTH = 8192;
const COMPACT_JWS = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

/** 1 to 128 printable ASCII characters. */
export const USER_ID = /^[\x20-\x7e]{1,128}$/;

const MAX_NAME_LENGTH = 100;
/** Controls, line breaks, halves of a pair, and every invisible mark, so two names that look alike are alike. */
const UNSAFE_IN_NAME = /[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/gu;

/** jose errors that speak to the token itself. Every other error means the check couldn't run. */
const TOKEN_FAULTS = [
  errors.JWTExpired,
  errors.JWTClaimValidationFailed,
  errors.JWTInvalid,
  errors.JWSInvalid,
  errors.JWSSignatureVerificationFailed,
  errors.JOSEAlgNotAllowed,
  errors.JOSENotSupported,
  errors.JWKSNoMatchingKey,
  errors.JWKSMultipleMatchingKeys,
];

/** Gives a name that is safe to show, or empty text when nothing is left. */
export function cleanName(value: unknown): string {
  if (typeof value !== "string") return "";
  // Counts whole characters, so the cut never splits a pair.
  return [...value.replace(UNSAFE_IN_NAME, "").trim()].slice(0, MAX_NAME_LENGTH).join("").trim();
}

/** A name for others to see. A name with `@` may be an email address, so it gives empty text. */
function shownName(value: unknown): string {
  const name = cleanName(value);
  return name.includes("@") ? "" : name;
}

const unauthorised = () => new Refusal(401, "unauthorised");

/** Builds the token check. The remote key set caches keys and refetches on an unknown key id. */
export function createTokenCheck(settings: OidcSettings, apps: readonly App[]): TokenCheck {
  const keys = createRemoteJWKSet(new URL(settings.jwksUrl));
  const issuer = settings.issuer.replace(/\/+$/, "");
  const clients = new Map<unknown, Pick<Caller, "app" | "role">>();
  for (const app of apps) {
    clients.set(app.clientId, { app, role: "person" });
    if (app.backendClientId !== undefined) clients.set(app.backendClientId, { app, role: "backend" });
  }

  async function verify(token: string): Promise<JWTPayload> {
    try {
      const { payload } = await jwtVerify(token, keys, {
        // Keycloak leaves the slash off `iss`, and other providers keep it, so both forms pass.
        issuer: [issuer, `${issuer}/`],
        audience: settings.audience,
        algorithms: ["RS256"],
        // A token with no expiry would work for ever.
        requiredClaims: ["exp"],
      });
      return payload;
    } catch (err) {
      throw TOKEN_FAULTS.some((fault) => err instanceof fault) ? unauthorised() : new Refusal(503, "auth-unavailable");
    }
  }

  return async (token) => {
    if (token === undefined || token.length > MAX_TOKEN_LENGTH || !COMPACT_JWS.test(token)) throw unauthorised();
    const { sub, azp, name, preferred_username: username, exp } = await verify(token);
    if (sub === undefined || !USER_ID.test(sub)) throw unauthorised();
    // The client id decides the role, so a page can never act as a backend (ADR-0102).
    const client = clients.get(azp);
    if (client === undefined) throw new Refusal(403, "unknown-app");
    return { ...client, userId: sub, name: shownName(name) || shownName(username) || sub, expiresAt: Number(exp) * 1000 };
  };
}
