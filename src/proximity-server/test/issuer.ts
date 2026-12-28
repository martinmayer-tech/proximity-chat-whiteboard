import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import type { App } from "../src/types.ts";

export const ISSUER = "http://issuer.test/realms/whiteboard";
export const AUDIENCE = "proximity-chat";

/** Claims that differ from the defaults. `null` leaves the claim out. */
export interface TokenOptions {
  audience?: string | string[] | null;
  issuer?: string | null;
  /** A `jose` span such as `5m`, or seconds since the epoch. */
  expires?: string | number | null;
  name?: unknown;
  preferredUsername?: unknown;
  /** Signs with a key that the key server doesn't publish, under the published key id. */
  forged?: boolean;
}

/** A local key server that stands in for Keycloak and signs tokens for tests. */
export interface Issuer {
  /** The shape that `createTokenCheck` takes. */
  settings: { issuer: string; audience: string; jwksUrl: string };
  /** Signs a token for any client id. The name defaults to the subject. */
  token(azp: string | null, subject: string | null, options?: TokenOptions): Promise<string>;
  /** Signs a person's token of the app. */
  person(app: App, userId: string, options?: TokenOptions): Promise<string>;
  /** Signs a token of the app's backend. */
  backend(app: App, options?: TokenOptions): Promise<string>;
  /** While down, the key server answers 500, as Keycloak does during a restart. */
  setDown(down: boolean): void;
  close(): Promise<void>;
}

export async function startIssuer(): Promise<Issuer> {
  const [pair, stranger] = await Promise.all([generateKeyPair("RS256"), generateKeyPair("RS256")]);
  const jwk = { ...(await exportJWK(pair.publicKey)), kid: "test-key", alg: "RS256", use: "sig" };
  let down = false;
  const server = createServer((_request, response) => {
    response.writeHead(down ? 500 : 200, { "Content-Type": "application/json" });
    response.end(down ? "{}" : JSON.stringify({ keys: [jwk] }));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;

  const token: Issuer["token"] = (azp, subject, options = {}) => {
    const { audience = AUDIENCE, issuer = ISSUER, expires = "5m", name = subject, preferredUsername, forged = false } = options;
    const claims: Record<string, unknown> = {};
    if (azp !== null) claims.azp = azp;
    if (name !== null) claims.name = name;
    if (preferredUsername !== undefined) claims.preferred_username = preferredUsername;
    const jwt = new SignJWT(claims).setProtectedHeader({ alg: "RS256", kid: "test-key" }).setIssuedAt();
    if (subject !== null) jwt.setSubject(subject);
    if (issuer !== null) jwt.setIssuer(issuer);
    if (audience !== null) jwt.setAudience(audience);
    if (expires !== null) jwt.setExpirationTime(expires);
    return jwt.sign(forged ? stranger.privateKey : pair.privateKey);
  };

  return {
    settings: { issuer: ISSUER, audience: AUDIENCE, jwksUrl: `http://127.0.0.1:${port}/certs` },
    token,
    person: (app, userId, options) => token(app.clientId, userId, options),
    backend: (app, options) => {
      if (app.backendClientId === undefined) throw new Error("the app has no backend");
      return token(app.backendClientId, `service-${app.id}`, options);
    },
    setDown: (value) => (down = value),
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}
