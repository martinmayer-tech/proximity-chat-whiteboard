---
title: "ADR 0089: Relay peer limits"
summary: "The TURN relay loads one peer limits file that refuses special-use peers, turns off TCP relay, and sets quotas. A TURN client test checks the running relay in CI."
status: "superseded"
component: "-"
version: "0.71.0"
---
# ADR-0089 - Relay peer limits

**Feature:** 0000092-relay-peer-limits
**Decided by:** agent
**Date:** 2026-12-25T09:55:22Z
**Superseded by:** ADR-0103

## Context

The Compose relay ran with `-n` on the host network, with no peer limits. Any signed-in person can get relay credentials. With them, a client could ask the relay to send traffic to loopback or private addresses on the relay host. Those include the Compose network, where PostgreSQL uses trust auth (ADR-0005).

## Decision

- `deploy/turn/peer-limits.conf` holds the limits, and Compose and CI both load it with `-c`.
- The file denies each special-use IPv4 and IPv6 range from RFC 6890. It also sets `no-tcp-relay` and `no-multicast-peers`.
- `user-quota=48` covers 8 links, 3 TURN URLs, and one restart each. `total-quota=1200` bounds the host.
- CI adds `--allowed-peer-ip=127.0.0.1`, because its browser suites relay through loopback. coturn lets an allowed address win over a denied range.
- `relay-check` in `canvas-web` holds a small TURN client. In CI it asks the relay for permissions to private and metadata addresses, and expects 403 for each.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Flags in each command | No new file | Compose and CI drift apart | One file keeps them equal |
| A bridge network for the relay | Isolates the host | Breaks the relay port range on many hosts | ADR-0065 chose the host network |
| A PostgreSQL password | Defence in depth | ADR-0080 keeps trust auth | The deny list covers the container ranges |

## Consequences

**Positive:**
- A relay credential reaches public peers only.

**Negative:**
- A host whose own relay address is private needs `allowed-peer-ip` for that address.

**Risks:**
- A coturn upgrade could rename an option. The CI relay check fails if the limits stop working.
