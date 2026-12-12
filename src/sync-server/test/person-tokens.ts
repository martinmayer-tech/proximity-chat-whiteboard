import { randomBytes } from "node:crypto";
import { createServer, type Server as HttpServer } from "node:http";
import { exportJWK, generateKeyPair, SignJWT, type CryptoKey } from "jose";
import type { OidcSettings } from "../src/auth.ts";

const ISSUER = "http://issuer.test/realms/whiteboard";
const AUDIENCE = "sync-server";

/** A local key set server that stands in for Keycloak, and signs person tokens for tests. */
export interface PersonIssuer {
  settings: OidcSettings;
  token(subject: string): Promise<string>;
  close(): Promise<void>;
}

export async function startPersonIssuer(): Promise<PersonIssuer> {
  const pair = await generateKeyPair("RS256");
  const key: CryptoKey = pair.privateKey;
  const jwk = { ...(await exportJWK(pair.publicKey)), kid: "test-key", alg: "RS256", use: "sig" };
  const server: HttpServer = createServer((_req, res) => {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ keys: [jwk] }));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (address === null || typeof address === "string") throw new Error("no port");
  return {
    settings: { issuer: ISSUER, audience: AUDIENCE, jwksUrl: `http://127.0.0.1:${address.port}/certs` },
    token: (subject) =>
      new SignJWT({ name: subject })
        .setProtectedHeader({ alg: "RS256", kid: "test-key" })
        .setSubject(subject)
        .setIssuer(ISSUER)
        .setAudience(AUDIENCE)
        .setIssuedAt()
        .setExpirationTime("5m")
        .sign(key),
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

/** A fresh agent token secret per run, so no secret lives in the repository. */
export function testSecret(): string {
  return randomBytes(32).toString("base64url");
}
