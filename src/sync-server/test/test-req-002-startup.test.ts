import { randomBytes } from "node:crypto";
import pino from "pino";
import { describe, expect, it, vi } from "vitest";
import { oidcJwksUrl } from "../src/auth.ts";
import { readSettings, SettingsError } from "../src/settings.ts";
import { allowedOriginsFrom, authSettings, historyOverrides, proximitySettings } from "../src/startup.ts";

const ISSUER = "https://id.example.com";

function quietLogger() {
  const logger = pino({ level: "silent" });
  const warn = vi.spyOn(logger, "warn");
  const info = vi.spyOn(logger, "info");
  return { logger, warn, info };
}

describe("req-002-startup-tests: startup steps are pure functions of the settings", () => {
  it("AC-1: AUTH_DISABLED=true wins over an issuer and logs a warning", () => {
    const { logger, warn, info } = quietLogger();
    const auth = authSettings(readSettings({ AUTH_DISABLED: "true", OIDC_ISSUER: ISSUER }), logger);
    expect(auth).toEqual({ disabled: true });
    expect(warn).toHaveBeenCalledWith("AUTH_DISABLED is true, so any client can open any board");
    expect(info).not.toHaveBeenCalled();
  });

  it("AC-1: an issuer alone gives the default JWKS URL and audience", () => {
    const { logger, warn, info } = quietLogger();
    const auth = authSettings(readSettings({ OIDC_ISSUER: ISSUER }), logger);
    expect(auth).toEqual({ issuer: ISSUER, audience: "sync-server", jwksUrl: oidcJwksUrl(ISSUER) });
    expect(info).toHaveBeenCalledWith({ issuer: ISSUER }, "token checks on");
    expect(warn).not.toHaveBeenCalled();
  });

  it("AC-1: an issuer with a JWKS override and audience uses both", () => {
    const { logger } = quietLogger();
    const env = readSettings({ OIDC_ISSUER: ISSUER, OIDC_AUDIENCE: "boards", OIDC_JWKS_URL: "https://keys.example.com/jwks" });
    expect(authSettings(env, logger)).toEqual({ issuer: ISSUER, audience: "boards", jwksUrl: "https://keys.example.com/jwks" });
  });

  it("AC-1: no issuer and auth on stops startup", () => {
    const { logger } = quietLogger();
    expect(() => authSettings(readSettings({}), logger)).toThrow("set OIDC_ISSUER, or AUTH_DISABLED=true for local development");
  });

  it("AC-1: each history variable sets its override", () => {
    const env = readSettings({ HISTORY_RATIO: "4", HISTORY_FORCE_RATIO: "8", HISTORY_MIN_BYTES: "1024", HISTORY_QUIET_MS: "500" });
    expect(historyOverrides(env)).toEqual({ ratio: 4, forceRatio: 8, minBytes: 1024, quietMs: 500 });
    expect(historyOverrides(readSettings({ HISTORY_QUIET_MS: "0" }))).toEqual({ quietMs: 0 });
  });

  it("AC-1: no history variables give no overrides", () => {
    expect(historyOverrides(readSettings({}))).toEqual({});
  });

  it("AC-1: origins split on commas with blanks dropped", () => {
    expect(allowedOriginsFrom(readSettings({ ALLOWED_ORIGINS: " https://a.example , ,https://b.example," }))).toEqual([
      "https://a.example",
      "https://b.example",
    ]);
    expect(allowedOriginsFrom(readSettings({}))).toBeUndefined();
  });

  it("req-001: the proximity service needs its URL and secret, and takes the other two from the realm", () => {
    const secret = randomBytes(24).toString("hex");
    const pair = { OIDC_ISSUER: `${ISSUER}/realms/x/`, PROXIMITY_URL: "http://proximity:1300/", PROXIMITY_CLIENT_SECRET: secret };
    expect(proximitySettings(readSettings(pair))).toEqual({
      url: "http://proximity:1300",
      tokenUrl: `${ISSUER}/realms/x/protocol/openid-connect/token`,
      clientId: "whiteboard-backend",
      clientSecret: secret,
    });
    const named = { ...pair, PROXIMITY_CLIENT_ID: "other", OIDC_TOKEN_URL: "http://keycloak:8080/token" };
    expect(proximitySettings(readSettings(named))).toMatchObject({ clientId: "other", tokenUrl: "http://keycloak:8080/token" });
    expect(proximitySettings(readSettings({ OIDC_ISSUER: ISSUER, PROXIMITY_URL: "", PROXIMITY_CLIENT_SECRET: "" }))).toBeUndefined();
  });

  it("req-001: half a pair stops startup, but not with auth off", () => {
    const secret = randomBytes(24).toString("hex");
    const settings = { OIDC_ISSUER: ISSUER, PROXIMITY_URL: "http://proximity:1300", PROXIMITY_CLIENT_SECRET: secret };
    expect(() => readSettings({ ...settings, PROXIMITY_CLIENT_SECRET: "" })).toThrow(new SettingsError(["PROXIMITY_CLIENT_SECRET"]));
    expect(() => readSettings({ ...settings, PROXIMITY_URL: "" })).toThrow(new SettingsError(["PROXIMITY_URL"]));
    expect(() => readSettings({ ...settings, PROXIMITY_URL: "proximity:1300" })).toThrow(new SettingsError(["PROXIMITY_URL"]));
    expect(() => readSettings({ ...settings, OIDC_TOKEN_URL: "keycloak" })).toThrow(new SettingsError(["OIDC_TOKEN_URL"]));
    for (const half of [{ PROXIMITY_URL: "" }, { PROXIMITY_CLIENT_SECRET: "" }, {}]) {
      expect(proximitySettings(readSettings({ ...settings, ...half, AUTH_DISABLED: "true" }))).toBeUndefined();
    }
  });
});
