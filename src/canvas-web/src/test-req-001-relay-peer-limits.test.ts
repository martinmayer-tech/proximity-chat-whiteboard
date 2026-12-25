import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const limits = () => read("../../../deploy/turn/peer-limits.conf");

/** Special-use ranges the relay must refuse as peers (RFC 6890). */
const DENIED = [
  "0.0.0.0-0.255.255.255",
  "10.0.0.0-10.255.255.255",
  "100.64.0.0-100.127.255.255",
  "127.0.0.0-127.255.255.255",
  "169.254.0.0-169.254.255.255",
  "172.16.0.0-172.31.255.255",
  "192.168.0.0-192.168.255.255",
  "224.0.0.0-255.255.255.255",
  "::-::1",
  "::ffff:0.0.0.0-::ffff:255.255.255.255",
  "fc00::-fdff:ffff:ffff:ffff:ffff:ffff:ffff:ffff",
  "fe80::-febf:ffff:ffff:ffff:ffff:ffff:ffff:ffff",
];

describe("req-001-relay-peer-limits: the relay refuses special-use peers and sets quotas", () => {
  it("AC-1: the peer limits deny each special-use range", () => {
    const lines = limits().split("\n");
    for (const range of DENIED) expect(lines).toContain(`denied-peer-ip=${range}`);
    expect(limits()).not.toMatch(/^allowed-peer-ip/m);
  });

  it("AC-2: the peer limits turn off TCP relay and set quotas", () => {
    const lines = limits().split("\n");
    expect(lines).toContain("no-tcp-relay");
    expect(lines).toContain("no-multicast-peers");
    expect(lines).toContain("user-quota=48");
    expect(lines).toContain("total-quota=1200");
  });

  it("AC-3: Compose and CI load the peer limits, and only CI opens its own loopback address", () => {
    const compose = read("../../../docker-compose.yml");
    const ci = read("../../../.github/workflows/app-ci.yml");
    for (const text of [compose, ci]) {
      expect(text).toContain("peer-limits.conf:/etc/turn/peer-limits.conf:ro");
      expect(text).toContain("-c /etc/turn/peer-limits.conf");
      expect(text).not.toMatch(/turnserver -n |\n\s+-n --/);
    }
    expect(compose).not.toContain("allowed-peer-ip");
    expect(compose).not.toContain("allow-loopback-peers");
    expect(ci).toContain("--allowed-peer-ip=127.0.0.1 ");
    expect(ci).toContain("run: pnpm --filter canvas-web run relay-check");
  });
});
