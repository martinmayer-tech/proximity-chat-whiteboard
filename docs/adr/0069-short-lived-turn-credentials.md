---
title: "ADR 0069: Short-lived TURN credentials"
summary: "sync-server mints coturn use-auth-secret credentials, and the page fetches them on voice join."
status: "superseded"
component: "sync-server"
version: "0.56.0"
---
# ADR-0069 - Short-lived TURN credentials

**Feature:** 0000070-short-lived-turn-credentials
**Decided by:** agent
**Date:** 2026-12-18T02:21:07Z
**Superseded by:** ADR-0103

## Context

The page bundle holds a static TURN password (ADR-0065). The north star limit "Relay security" asks for short-lived credentials.

## Decision

- `sync-server` serves `GET /api/v1/turn-credentials` to a signed-in person from an allowed origin. Agent tokens get 401.
- The username is `{unix expiry}:{userId}`. The credential is the base64 HMAC-SHA1 of the username under `TURN_SECRET`, as coturn `use-auth-secret` expects.
- `TURN_TTL_SECONDS` sets the lifetime, from 60 to 86400, default 3600. `TURN_URLS` lists the relay URLs.
- Without `TURN_SECRET`, the route answers 503 and the page keeps `VITE_ICE_SERVERS`.
- The page fetches on each voice join and gives up after 5 seconds.
- Compose runs coturn with `--use-auth-secret` and passes `TURN_SECRET` to both services. `TURN_PASSWORD` goes.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Send credentials over the sync socket | No new HTTP route | Mixes board sync with relay access | The HTTP API already has person auth and origin checks (ADR-0061) |
| Renew credentials during a call | Covers calls past the lifetime | More code and timers | coturn keeps a live allocation after expiry, so a call does not drop |
| Keep the static password beside the new route | Old builds keep working | The password stays public | It breaks the north star limit |

## Consequences

**Positive:**
- A leaked credential stops working after its lifetime.

**Negative:**
- Voice join waits for one HTTP call when a secret exists.

**Risks:**
- A signed-in person can share a credential until it expires.
