import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("req-003-relay-secret: the relay runs on the shared secret, with no static password", () => {
  it("AC-1: the relay suite gives sync-server the secret and the page no TURN credential", () => {
    const config = read("../playwright.turn.config.ts");
    expect(config).toContain("TURN_SECRET");
    expect(config).toContain("TURN_URLS");
    expect(config).not.toContain("VITE_ICE_SERVERS");
    expect(config).not.toContain("TURN_PASSWORD");
  });

  it("AC-1: Compose and CI run coturn with use-auth-secret", () => {
    const compose = read("../../../docker-compose.yml");
    const ci = read("../../../.github/workflows/app-ci.yml");
    for (const text of [compose, ci]) {
      expect(text).toContain("--use-auth-secret");
      expect(text).not.toContain("--lt-cred-mech");
      expect(text).not.toContain("TURN_PASSWORD");
    }
  });
});
