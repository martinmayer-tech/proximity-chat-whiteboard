---
title: "ADR 0083: Server hardening"
summary: "Agent edits check reset and size inside the transaction. Sockets close at token expiry. PostgreSQL calls time out. The relay needs auth unless an operator opts out."
status: "proposed"
component: "sync-server"
version: "0.66.0"
---
# ADR-0083 - Server hardening

**Feature:** 0000083-server-hardening
**Decided by:** agent
**Date:** 2026-12-20T21:14:13Z

## Context

The seventh-goal audit (ADR-0080) found five medium gaps in `sync-server`. An agent edit could get 200 and still vanish in a history reset. Tokens lived on in open sockets past their expiry. PostgreSQL calls had no timeout. Auth off with TURN on gave anyone relay credentials.

## Decision

- The edit route checks `resetting` and the size cap inside the synchronous transact callback. A reset can't start between the check and the write.
- Each WebSocket connection and event stream closes with 4401 `token-expired` when its token expires. The page rebuilds its provider and keeps its offline copy.
- The pool sets a 5 s connection timeout and 10 s query and statement timeouts.
- Startup refuses `AUTH_DISABLED=true` with `TURN_SECRET` unless `TURN_WITHOUT_AUTH=true`. The relay e2e suite sets it.
- The memory store drops its unread archive. `history.ts` drops per-board state when a board unloads.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A per-board lock across edit and reset | Explicit | More code, and a lock can leak | The synchronous callback already gives the same guarantee |
| Re-check tokens on each message | Catches revoke too | A JWKS or DB call per message | A timer costs nothing per message |
| Refuse auth off with TURN on outright | Simplest | Breaks the relay suite | An opt-in keeps the suite and fails closed |

## Consequences

**Positive:**
- A 200 reply means the edit stays. Tokens stop working on time.

**Negative:**
- People see a brief reconnect when their token expires.

**Risks:**
- Keycloak silent renew must work, or people see sign-in again at expiry.
