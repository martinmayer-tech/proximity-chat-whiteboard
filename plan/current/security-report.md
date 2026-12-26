---
title: "Security Report - 0000091-audit-fixes"
summary: "Security review of the token renewal, the relay guard, and the reset fixes."
---
# Security report - 0000091-audit-fixes

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| The relay reached private networks and cloud metadata addresses | `docker-compose.yml` | High | Mitigated. coturn 4.6.1 refused each of 5 private ranges with a 403 in a live probe |
| Any person could edit the retired-clock record and lock another out | `src/sync-server/src/history.ts` | High | Mitigated. The server restores the record. A record forged before 0.71.0 stays |
| An agent socket could outlive a revoke | `src/sync-server/src/server.ts` | Medium | Mitigated. The server checks the token again after the join |
| A renewal could switch the user on a socket | `src/sync-server/src/token-session.ts` | High | Mitigated. The user, agent token, and access must match, and tests cover each refusal |
| Token messages could flood the check | `src/sync-server/src/token-session.ts` | Medium | Mitigated. One check runs at a time, at most once a second |
| The PKCE verifier sat in local storage | `src/canvas-web/src/auth.ts` | Low | Mitigated. It stays in session storage |
| A peer could flood one repeated offer and delay calls to others | `src/canvas-web/src/voice.ts` | Medium | Mitigated. A link answers a repeat at most once in 5 seconds |

No credential appears in the diff. Open findings sit in the backlog as 0000093 to 0000102.

## Risk register cross-check

- R-001 a refresh weakens the expiry check: mitigated. Tests cover another user, a bad token, an empty token, and no token.
- R-002 denied ranges break a private relay: accepted. `TURN_ALLOW_PRIVATE_PEERS=true` lifted them in the live probe.

## Overall risk rating

Medium. No open critical or high finding. The Compose file still serves local use only (0000099).

## Top actions before production

1. Add a production Compose profile (0000099).
2. Cap sync bytes for each connection (0000094).
