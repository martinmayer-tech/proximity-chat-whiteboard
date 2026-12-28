import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { audioSettings, oidcSettings, readSettings, SettingsError } from "../src/settings.ts";
import { marker } from "./http-harness.ts";

const least = { OIDC_ISSUER: "https://id.test/realms/x", APPS_FILE: "/etc/apps.json" };
const voice = () => ({
  LIVEKIT_API_URL: "http://livekit:7880",
  LIVEKIT_PUBLIC_URL: "wss://voice.test",
  LIVEKIT_API_KEY: "devkey",
  LIVEKIT_API_SECRET: randomBytes(32).toString("hex"),
});

describe("req-001-settings", () => {
  it("fills in the defaults, and treats blank as unset", () => {
    const env = readSettings({ ...least, PORT: "", HOST: "", OIDC_AUDIENCE: "", OIDC_JWKS_URL: "", LIVEKIT_API_URL: "" });
    expect(env.PORT).toBe(1300);
    expect(env.HOST).toBe("127.0.0.1");
    expect(env.APPS_FILE).toBe("/etc/apps.json");
    expect(oidcSettings(env)).toEqual({
      issuer: "https://id.test/realms/x",
      audience: "proximity-chat",
      jwksUrl: "https://id.test/realms/x/protocol/openid-connect/certs",
    });
    expect(audioSettings(env)).toBeUndefined();
  });

  it("reads every setting", () => {
    const livekit = voice();
    const env = readSettings({ ...least, ...livekit, PORT: "0", HOST: "0.0.0.0", OIDC_ISSUER: "http://id.test/r//", OIDC_AUDIENCE: "other", OIDC_JWKS_URL: "http://keycloak:8080/certs" });
    expect(env.PORT).toBe(0);
    expect(env.HOST).toBe("0.0.0.0");
    expect(oidcSettings(env)).toEqual({ issuer: "http://id.test/r", audience: "other", jwksUrl: "http://keycloak:8080/certs" });
    expect(audioSettings(env)).toEqual({
      apiUrl: "http://livekit:7880",
      publicUrl: "wss://voice.test",
      apiKey: "devkey",
      apiSecret: livekit.LIVEKIT_API_SECRET,
    });
  });

  it.each([
    ["OIDC_ISSUER", { APPS_FILE: "a.json" }],
    ["APPS_FILE", { OIDC_ISSUER: least.OIDC_ISSUER }],
    ["OIDC_ISSUER", { ...least, OIDC_ISSUER: "id.test/realms/x" }],
    ["OIDC_ISSUER", { ...least, OIDC_ISSUER: "ftp://id.test" }],
    ["OIDC_JWKS_URL", { ...least, OIDC_JWKS_URL: "file:///keys" }],
    ["PORT", { ...least, PORT: "65536" }],
    ["PORT", { ...least, PORT: "1e3" }],
    ["PORT", { ...least, PORT: "-1" }],
    ["PORT", { ...least, PORT: "x1300" }],
  ])("stops at a bad %s", (name, env) => {
    expect(() => readSettings(env)).toThrow(new SettingsError([name]));
  });

  it("trusts a proxy only when told to", () => {
    expect(readSettings(least).TRUST_PROXY).toBe(false);
    expect(readSettings({ ...least, TRUST_PROXY: "" }).TRUST_PROXY).toBe(false);
    expect(readSettings({ ...least, TRUST_PROXY: "false" }).TRUST_PROXY).toBe(false);
    expect(readSettings({ ...least, TRUST_PROXY: "true" }).TRUST_PROXY).toBe(true);
    expect(() => readSettings({ ...least, TRUST_PROXY: "1" })).toThrow(new SettingsError(["TRUST_PROXY"]));
  });

  it("accepts the last port", () => {
    expect(readSettings({ ...least, PORT: "65535" }).PORT).toBe(65535);
  });

  it.each(["LIVEKIT_API_URL", "LIVEKIT_PUBLIC_URL", "LIVEKIT_API_KEY", "LIVEKIT_API_SECRET"])("stops when only %s is missing", (name) => {
    expect(() => readSettings({ ...least, ...voice(), [name]: "" })).toThrow(new SettingsError([name]));
  });

  it.each([
    ["LIVEKIT_API_URL", "wss://livekit.test"],
    ["LIVEKIT_PUBLIC_URL", "https://livekit.test"],
    ["LIVEKIT_API_SECRET", "x".repeat(31)],
  ])("stops at a bad %s", (name, value) => {
    expect(() => readSettings({ ...least, ...voice(), [name]: value })).toThrow(new SettingsError([name]));
  });

  it("names each bad setting once and never its value", () => {
    const bad = marker();
    let text = "";
    try {
      readSettings({ OIDC_ISSUER: bad, PORT: bad, LIVEKIT_API_URL: bad });
    } catch (err) {
      text = String(err);
    }
    expect(text).toContain("OIDC_ISSUER");
    expect(text).toContain("PORT");
    expect(text).toContain("APPS_FILE");
    expect(text).toContain("LIVEKIT_API_URL");
    expect(text).not.toContain(bad);
  });
});
