---
title: "ADR 0053: Stream revoke race"
summary: "The event stream checks its token again once it registers, and closes with 4401 if the token is gone."
status: "proposed"
component: "sync-server"
version: "0.43.0"
---
# ADR-0053 - Stream revoke race

**Feature:** 0000040-stream-revoke-race
**Decided by:** agent
**Date:** 2026-12-15T04:05:31Z

## Context

The bug hunt found that a revoke during a stream upgrade closes nothing (backlog 0000040).

## Decision

- After the socket registers, the stream checks the token again.
- A failed second check closes the socket with 4401 `token-revoked`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Register before the first check | One check | Counts refused streams against the cap | Refused streams must not hold slots |
| Lock revokes during upgrades | No second read | Couples two routes through shared state | A second read is local to the stream |

## Consequences

**Positive:**
- No stream outlives its token.

**Negative:**
- Each stream reads its token twice.

**Risks:**
- The Hocuspocus WebSocket keeps the same window.
