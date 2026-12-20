---
title: "Security Report - 0000083-server-hardening"
summary: "Security review of the sync-server hardening."
---
# Security report - 0000083-server-hardening

An independent subagent reviewed the diff against `origin/main`. It found no critical, high, or moderate defect.

## Findings

| Finding | Location | Severity | Mitigation |
|---------|----------|----------|------------|
| An unload during the reset store dropped the reset flag, so an edit could get 200 and then vanish | `src/sync-server/src/history.ts` `forget` | Low | Fixed. `forget` keeps the flag while the store runs. A test covers the window |
| `noteChange` after unload can put per-board state back | `src/sync-server/src/history.ts` | Low | Accepted. The entry clears at the next unload. No security effect |
| `TURN_WITHOUT_AUTH` can stand in production | `src/sync-server/src/settings.ts` | Low | Accepted. The opt-in is explicit, and the docs mark it for tests |
| A missing `exp` claim would close the socket at once | `src/sync-server/src/auth.ts` | Low | Accepted. It fails closed, and `requiredClaims` already demands `exp` |
| Sockets and streams outlived their token | `server.ts`, `board-events.ts` | Positive | Fixed. Each closes with 4401 `token-expired` at expiry |
| Auth off with TURN on handed out relay credentials | `settings.ts` | Positive | Fixed. Startup stops unless the opt-in stands |

Timers wait in steps past 2^31 ms, unref, and cancel on close. No credential appears in the diff.

## Risk register cross-check

- R-001 sync gap at expiry: mitigated. The page reconnects and keeps pending notes.
- R-002 half-changed document: mitigated. The checks throw before `applyUpdate`.
- R-003 slow database: mitigated. Callers map store errors to 503.
- R-004 relay suite opt-in: mitigated by `TURN_WITHOUT_AUTH=true` in the relay config only.

## Overall risk rating

Low. No critical or high finding.

## Top actions before production

1. Keep `TURN_WITHOUT_AUTH` out of production compose files.
