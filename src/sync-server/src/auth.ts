import { createRemoteJWKSet, errors, jwtVerify } from "jose";

/** The user that one connection belongs to. */
export interface ConnectionUser {
  userId: string;
  name: string;
  /** Set for an agent connection, so a revoke can find it (ADR-0022). */
  agentTokenId?: string;
  /** The person who owns an agent token. Person caps count an agent against its owner (ADR-0090). */
  ownerId?: string;
  /** When the token stops working, in milliseconds since the epoch (ADR-0083). */
  expiresAt?: number;
}

export interface OidcSettings {
  issuer: string;
  audience: string;
  /** Where to fetch the realm keys. A container may reach Keycloak at another host than the issuer. */
  jwksUrl: string;
}

/** `disabled` admits clients with no token. Only an explicit setting turns it on (ADR-0007). */
export type AuthSettings = OidcSettings | { disabled: true };

export type TokenCheck = (token: string | undefined) => Promise<ConnectionUser>;

const MAX_TOKEN_LENGTH = 8192;
const COMPACT_JWS = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

export class Unauthorised extends Error {}

/** The check couldn't run, as when the key server or the token store is down (ADR-0041). */
export class AuthUnavailable extends Error {}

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

/** Sorts a failed check into a token fault or an outage. */
export function checkFailure(err: unknown): Unauthorised | AuthUnavailable {
  if (err instanceof Unauthorised || err instanceof AuthUnavailable) return err;
  if (TOKEN_FAULTS.some((fault) => err instanceof fault)) return new Unauthorised();
  return new AuthUnavailable();
}

export const ANONYMOUS: ConnectionUser = { userId: "anonymous", name: "Anonymous" };

export function oidcJwksUrl(issuer: string): string {
  return `${issuer.replace(/\/$/, "")}/protocol/openid-connect/certs`;
}

/** The issuer with and without a trailing slash. */
function issuerForms(issuer: string): string[] {
  const bare = issuer.replace(/\/+$/, "");
  return [bare, `${bare}/`];
}

/** Builds the token check. The remote key set caches keys and refetches on an unknown key id. */
export function createTokenCheck(settings: AuthSettings): TokenCheck {
  if ("disabled" in settings) return () => Promise.resolve(ANONYMOUS);
  const keys = createRemoteJWKSet(new URL(settings.jwksUrl));
  return async (token) => {
    if (!token || token.length > MAX_TOKEN_LENGTH || !COMPACT_JWS.test(token)) throw new Unauthorised();
    try {
      const { payload } = await jwtVerify(token, keys, {
        // Keycloak leaves the slash off `iss`, and other providers keep it, so both forms pass (ADR-0035).
        issuer: issuerForms(settings.issuer),
        audience: settings.audience,
        algorithms: ["RS256"],
        // A token with no expiry would work for ever (ADR-0042).
        requiredClaims: ["exp"],
      });
      if (typeof payload.sub !== "string" || payload.sub === "") throw new Unauthorised();
      const name =
        (typeof payload.name === "string" && payload.name) ||
        (typeof payload.preferred_username === "string" && payload.preferred_username) ||
        payload.sub;
      // requiredClaims makes exp present, so a person socket can close when the token expires.
      return { userId: payload.sub, name, expiresAt: (payload.exp ?? 0) * 1000 };
    } catch (err) {
      throw checkFailure(err);
    }
  };
}
