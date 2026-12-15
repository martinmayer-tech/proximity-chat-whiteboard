import { randomUUID } from "node:crypto";
import { decodeProtectedHeader, jwtVerify, SignJWT } from "jose";
import { z } from "zod";
import { Unauthorised } from "./auth.ts";

/** Agent tokens carry these claims, so a Keycloak token can never pass as one (ADR-0022). */
export const AGENT_TOKEN_ISSUER = "sync-server";
export const AGENT_TOKEN_AUDIENCE = "agent";
/** A shorter secret is too easy to guess. `main.ts` refuses to start with one. */
export const MIN_SECRET_LENGTH = 32;
export const MAX_BOARDS_PER_TOKEN = 20;
export const MAX_TOKEN_DAYS = 90;
const DAY_MS = 86_400_000;
const MAX_TOKEN_LENGTH = 8192;
const BOARD_ID = /^[a-z0-9-]{1,64}$/;
// Visible text only: no control, format, surrogate, or line and paragraph separator
// characters, so a name can't reorder or hide its letters (ADR-0052).
const PRINTABLE = /^[^\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]+$/u;

export const tokenRequest = z
  .object({
    name: z.string().trim().min(1).max(64).regex(PRINTABLE),
    boards: z
      .array(z.string().regex(BOARD_ID))
      .min(1)
      .max(MAX_BOARDS_PER_TOKEN)
      .refine((boards) => new Set(boards).size === boards.length, "boards must be unique"),
    access: z.enum(["read", "write"]),
    expiresInDays: z.number().int().min(1).max(MAX_TOKEN_DAYS).default(30),
  })
  .strict();

export type TokenRequest = z.infer<typeof tokenRequest>;
export type AgentAccess = TokenRequest["access"];

/** What `agent_tokens` keeps for one token. It never holds the token itself. */
export interface AgentTokenRecord {
  id: string;
  ownerId: string;
  name: string;
  boards: string[];
  access: AgentAccess;
  createdAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
}

/** What a verified token allows. */
export interface AgentGrant {
  tokenId: string;
  ownerId: string;
  boards: string[];
  access: AgentAccess;
}

export function newTokenRecord(ownerId: string, request: TokenRequest, now = new Date()): AgentTokenRecord {
  return {
    id: randomUUID(),
    ownerId,
    name: request.name,
    boards: [...request.boards],
    access: request.access,
    createdAt: now,
    expiresAt: new Date(now.getTime() + request.expiresInDays * DAY_MS),
    revokedAt: null,
  };
}

function key(secret: string): Uint8Array {
  return new TextEncoder().encode(secret);
}

export function signAgentToken(secret: string, record: AgentTokenRecord): Promise<string> {
  return new SignJWT({ boards: record.boards, access: record.access })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer(AGENT_TOKEN_ISSUER)
    .setAudience(AGENT_TOKEN_AUDIENCE)
    .setSubject(record.ownerId)
    .setJti(record.id)
    .setIssuedAt(Math.floor(record.createdAt.getTime() / 1000))
    .setExpirationTime(Math.floor(record.expiresAt.getTime() / 1000))
    .sign(key(secret));
}

const grantClaims = z.object({
  jti: z.uuid(),
  sub: z.string().min(1),
  boards: z.array(z.string().regex(BOARD_ID)).min(1).max(MAX_BOARDS_PER_TOKEN),
  access: z.enum(["read", "write"]),
});

/** Checks the signature, issuer, audience, and expiry. The caller still checks the record. */
export async function verifyAgentToken(secret: string, token: string): Promise<AgentGrant> {
  if (token.length > MAX_TOKEN_LENGTH) throw new Unauthorised();
  try {
    const { payload } = await jwtVerify(token, key(secret), {
      issuer: AGENT_TOKEN_ISSUER,
      audience: AGENT_TOKEN_AUDIENCE,
      algorithms: ["HS256"],
      // A token with no expiry would work for ever (ADR-0042).
      requiredClaims: ["exp"],
    });
    const claims = grantClaims.parse(payload);
    return { tokenId: claims.jti, ownerId: claims.sub, boards: claims.boards, access: claims.access };
  } catch {
    throw new Unauthorised();
  }
}

/** True for a token signed with HS256. Keycloak signs with RS256, so the header tells the two apart. */
export function isAgentToken(token: string | undefined): boolean {
  if (!token || token.length > MAX_TOKEN_LENGTH) return false;
  try {
    return decodeProtectedHeader(token).alg === "HS256";
  } catch {
    return false;
  }
}

export function allowsBoard(grant: Pick<AgentGrant, "boards">, documentName: string): boolean {
  return grant.boards.some((board) => documentName === `board:${board}`);
}
