import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("req-002-tls-relay-call: the relay serves TURN over TLS", () => {
  it("AC-1: the relay suite takes a TLS run that offers only a turns URL and checks the protocol", () => {
    const config = read("../playwright.turn.config.ts");
    expect(config).toContain("TURN_TRANSPORT");
    expect(config).toContain("turns:");
    const spec = read("../e2e-turn/test-req-002-relay-call.spec.ts");
    expect(spec).toContain("relayProtocol");
  });

  it("AC-1: Compose turns TLS on only with a certificate, and CI runs the TLS relay with a run-time certificate", () => {
    const compose = read("../../../docker-compose.yml");
    expect(compose).toContain("--tls-listening-port=5349");
    expect(compose).toContain("/certs/cert.pem");
    expect(compose).toContain("--no-tls");
    const ci = read("../../../.github/workflows/app-ci.yml");
    expect(ci).toContain("test-relay-certs.sh");
    expect(ci).toContain("--tls-listening-port=5349");
    expect(ci).toContain("TURN_TRANSPORT: tls");
  });

  it("the repo ignores the Compose certificate folder", () => {
    expect(read("../../../.gitignore")).toContain("deploy/turn-certs/");
  });
});
