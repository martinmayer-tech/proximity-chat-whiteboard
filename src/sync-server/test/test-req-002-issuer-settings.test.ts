import { afterEach, describe, expect, it } from "vitest";
import { createTokenCheck } from "../src/auth.ts";
import { readSettings } from "../src/settings.ts";
import { startPersonIssuer, type PersonIssuer } from "./person-tokens.ts";

let issuer: PersonIssuer | undefined;

afterEach(async () => {
  await issuer?.close();
  issuer = undefined;
});

describe("req-002-issuer-settings: the issuer setting", () => {
  it("AC-1: an issuer without a scheme stops startup", () => {
    expect(() => readSettings({ OIDC_ISSUER: "localhost:8080/realms/whiteboard" })).toThrow(/OIDC_ISSUER/);
    expect(() => readSettings({ OIDC_JWKS_URL: "ftp://keys.example/certs" })).toThrow(/OIDC_JWKS_URL/);
    expect(readSettings({ OIDC_ISSUER: "http://issuer.test/realms/whiteboard/" }).OIDC_ISSUER).toBe("http://issuer.test/realms/whiteboard");
  });

  it("AC-2: a trailing slash still lets tokens through", async () => {
    issuer = await startPersonIssuer();
    const check = createTokenCheck({ ...issuer.settings, issuer: `${issuer.settings.issuer}/` });
    const user = await check(await issuer.token("user-ada"));
    expect(user.userId).toBe("user-ada");
  });
});
