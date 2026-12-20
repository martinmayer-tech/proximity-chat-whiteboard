import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("req-001-trusted-relay-certificate: the TLS relay run checks the certificate", () => {
  it("AC-1: no config or workflow skips the certificate check, and CI runs the CA script", () => {
    expect(read("../playwright.turn.config.ts")).not.toContain("ignore-certificate-errors");
    const ci = read("../../../.github/workflows/app-ci.yml");
    expect(ci).not.toContain("ignore-certificate-errors");
    expect(ci).toContain("src/canvas-web/scripts/test-relay-certs.sh");
    expect(ci).toContain("libnss3-tools");
  });

  it("AC-1: the script signs the relay certificate with a CA, deletes the CA key, and trusts the CA in NSS", () => {
    const script = read("../scripts/test-relay-certs.sh");
    expect(script).toContain("set -euo pipefail");
    expect(script).toContain("basicConstraints=critical,CA:TRUE");
    expect(script).toContain("subjectAltName=IP:127.0.0.1");
    expect(script).toMatch(/rm -f "\$\w+\/ca-key\.pem"/);
    expect(script).toContain("certutil -d \"sql:$HOME/.pki/nssdb\" -A");
  });
});
