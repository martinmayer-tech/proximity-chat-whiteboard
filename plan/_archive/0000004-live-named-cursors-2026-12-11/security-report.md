# Security Report - Live named cursors

**Feature:** 0000004-live-named-cursors
**Version:** 0.4.0

## Summary

**Overall Risk Assessment:** medium
**Components Reviewed:** board-model, sync-server, canvas-web, the sign-in e2e setup
**Review Scope:** the diff against `origin/main`

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-401 | medium | availability | sync-server | A client can send many small valid awareness updates, and the server relays each to every peer (`src/sync-server/src/presence.ts`) | Add a per-connection rate cap before a non-local deployment. Filed as backlog 0000018 | open |
| S-402 | low | auth | sync-server | A client could claim another person's name or client id | `presence.ts` replaces `user` from the token and binds one client id per connection. Verified with a real token | mitigated |
| S-403 | low | injection | canvas-web | A peer's name could carry HTML | `src/canvas-web/src/cursors.ts` sets the label through `textContent`. The colour comes from the fixed set in board-model, never from the client | mitigated |
| S-404 | low | injection | sync-server | A client sends any awareness JSON | The server keeps `user` and `cursor` only, checks each coordinate as a finite number within 1e9, and drops a state above 1024 bytes | mitigated |
| S-405 | low | data-exposure | sync-server | Peers on a board see each person's display name and cursor | ADR-0008 accepts it. Everyone on a board shares it by design. The log holds no name or position | accepted |
| S-406 | low | auth | sync-server | A client could remove another client's presence | `presence.ts` drops removals for any client id that the connection does not own | mitigated |
| S-407 | informational | credentials | canvas-web e2e | The sign-in e2e setup creates three users | Random passwords from the admin API at run time. No password in the repo | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| No new package | not applicable | none | none | none |
| Whole workspace (`pnpm audit`) | lock file at this commit | none | none | none |

## Risk Register Cross-Reference

| Risk | Status in code |
|------|----------------|
| R-001 spoofed name | Mitigated, S-402 |
| R-002 awareness flood | Partly mitigated. The size cap and the client throttle hold. The rate cap stays open, S-401 |
| R-003 name as HTML | Mitigated, S-403 |
| R-004 labels block clicks | Mitigated. `.remote-cursor` sets `pointer-events: none` in `src/canvas-web/src/styles.css` |
| R-005 stale cursor | Mitigated. Verification saw a closed client's cursor go within 400 ms |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Name spoofing | Crafted awareness state | sync-server | medium | high | Server stamping from the token | none |
| Presence flood | Many small updates | sync-server, peers | medium | medium | Size cap, client throttle | Rate cap |
| Script injection | A crafted display name | canvas-web | low | high | Text-only labels | CSP, backlog 0000015 |

## Recommendations

1. Add a per-connection awareness rate cap before a non-local deployment (backlog 0000018).
2. Ship the CSP from backlog 0000015 before a non-local deployment.

No critical or high finding is open.
