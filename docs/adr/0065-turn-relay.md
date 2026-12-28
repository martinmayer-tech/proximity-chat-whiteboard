---
title: "ADR 0065: TURN relay"
summary: "Compose gains an optional coturn relay, `VITE_ICE_POLICY` can force relay paths, and a CI suite proves relay calls."
status: "superseded"
component: "canvas-web"
version: "0.53.0"
---
# ADR-0065 - TURN relay

**Feature:** 0000067-turn-relay
**Decided by:** agent
**Date:** 2026-12-16T21:15:53Z
**Superseded by:** ADR-0103

## Context

Voice uses host candidates only, so blocked networks can't connect (ADR-0064).

## Decision

- Compose runs coturn under the `turn` profile, with a password from `TURN_PASSWORD`.
- `VITE_ICE_POLICY=relay` sets `iceTransportPolicy: relay`.
- Voice stats report the path type.
- CI runs a relay suite against a coturn container.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Short-lived credentials from `sync-server` | Hides a lasting password | Needs a new route and secret | A follow-up row can add it |
| A hosted TURN service | No server to run | Needs an outside account | The repo would depend on it |

## Consequences

**Positive:**
- Calls can connect where direct paths fail.

**Negative:**
- Page users can read a static TURN password.

**Risks:**
- A relay on a public host with a static password can carry others' traffic.
