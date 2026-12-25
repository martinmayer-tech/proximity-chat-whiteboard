---
title: "Security Report - 0000093-sync-request-caps"
summary: "Security review of the sync request and connection caps."
---
# Security report - 0000093-sync-request-caps

The agent reviewed the diff against `origin/main`. It found no critical or high finding.

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| Sync step 1 had no cap, so a client could make the server copy the board without limit | `src/sync-server/src/server.ts` | Positive | Fixed. Caps per socket and per person, and a slow-reader check |
| One socket could open many board connections | `src/sync-server/src/server.ts` | Positive | Fixed. 8 per socket and 32 per person |
| Agent tokens counted as separate people | `src/sync-server/src/server.ts` | Positive | Fixed in review. Person caps key on the token owner |
| With auth off, the person caps do not apply | `src/sync-server/src/limits.ts` | Low | Accepted. Auth off is for a local stack, and the socket caps still apply |
| Many accounts can still open many sockets | `src/sync-server/src/server.ts` | Low | Accepted. Row 75 slows account creation |

No credential appears in the diff.

## Risk register cross-check

- R-001 many tabs: mitigated. A person may hold 32 connections.

## Overall risk rating

Low. No critical or high finding.

## Top actions before production

1. Watch `sync-rate-limited` and `slow-reader` warnings after deploy.
