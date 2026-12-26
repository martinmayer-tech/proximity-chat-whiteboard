import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const compose = readFileSync(fileURLToPath(new URL("../../../docker-compose.yml", import.meta.url)), "utf8");
const turn = compose.slice(compose.indexOf("\n  turn:"), compose.indexOf("\n  postgres:"));

describe("REQ-004 relay guard", () => {
  it("AC-1: the relay denies private, link-local, and shared ranges by default", () => {
    for (const range of [
      "0.0.0.0-0.255.255.255",
      "10.0.0.0-10.255.255.255",
      "100.64.0.0-100.127.255.255",
      "127.0.0.0-127.255.255.255",
      "169.254.0.0-169.254.255.255",
      "172.16.0.0-172.31.255.255",
      "192.168.0.0-192.168.255.255",
      "::1",
      "::ffff:0:0-::ffff:ffff:ffff",
      "fc00::-fdff:ffff:ffff:ffff:ffff:ffff:ffff:ffff",
      "fe80::-febf:ffff:ffff:ffff:ffff:ffff:ffff:ffff",
    ]) {
      expect(turn).toContain(`--denied-peer-ip=${range}`);
    }
    expect(turn).toContain("--no-multicast-peers");
    expect(turn).toContain("--no-tcp-relay");
  });

  it("AC-1: only an explicit true lifts the private ranges", () => {
    expect(turn).toContain("TURN_ALLOW_PRIVATE_PEERS: ${TURN_ALLOW_PRIVATE_PEERS:-}");
    expect(turn).toContain('if [ "$$TURN_ALLOW_PRIVATE_PEERS" = "true" ]; then');
  });
});
