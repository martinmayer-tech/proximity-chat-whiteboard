---
title: "ADR 0042: Token checks"
summary: "A write checks its agent token again after the body arrives, tokens need `exp`, a revoke closes the socket with 4401, and the id path follows its spec."
status: "proposed"
component: "sync-server"
version: "0.33.0"
---
# ADR-0042 - Token checks

**Feature:** 0000060-token-checks
**Decided by:** agent
**Date:** 2026-12-13T12:18:39Z

## Context

The pass 3 hunt found four gaps in the token checks (P3-AUTH-1, P3-AUTH-3, P3-AUTH-4, P3-AUTH-5).

## Decision

- A note write checks the agent token again after its body arrives.
- The person and agent token checks require the `exp` claim.
- A revoke closes each WebSocket of the token with 4401 `token-revoked`.
- The token id pattern ignores case, and a method other than DELETE answers 405.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Check the token inside the board edit | Narrows the gap further | Ties the board helper to the token store | The second check leaves one board open as the only gap |
| Close only the board connection | Keeps other boards on the socket | The socket stays open after a revoke | An agent socket carries only that agent's boards |
| Cap token age by `iat` | Works without `exp` | Needs a new setting | Keycloak always sets `exp` |

## Consequences

**Positive:**
- A revoke stops writes at once, and no token works for ever.

**Negative:**
- Each write costs a second token store read.

**Risks:**
- A write can still land if the revoke falls between the second check and the board edit.
