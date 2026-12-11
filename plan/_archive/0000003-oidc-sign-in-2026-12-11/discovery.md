---
title: "Discovery - 0000003-oidc-sign-in"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000003-oidc-sign-in

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ holds three components and plan/_archive/ holds 0000001 and 0000002` |
| Git pre-flight | `branch claude/determined-cray-gsbaps reset to origin/main at 5e093c4 after PR 2 merged` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.2.0`
- Prior features (`plan/_archive/`): 0000001-shared-canvas-skeleton and 0000002-board-persistence, both 11 DEC 2026.
- Constraining ADRs: ADR-0002 (`sync-server` owns each board document), ADR-0004 (host checks, CI builds images), ADR-0005 (`trust` auth for PostgreSQL, no password in the repo).
- North-star Limits: OpenID Connect through oidc-client-ts, Keycloak 26.4 in Docker Compose for tests, jose for server tokens.
- Security reports: S-001 of 0000001 (no sign-in) stays accepted until this row. S-106 of 0000002 says to revisit browser copies once sign-in ships.
- `sync-server` checks the browser `Origin` and the board name in `onAuthenticate`. It accepts every client that passes those checks.
- Backlog: 0000011 to 0000016 open. 0000015 (CSP) will need the Keycloak origin in `connect-src` later.
- Session tools: Java 21.0.13 installed. Keycloak 26.4.7 downloads from github.com and runs from `/var/tmp/kc`. No Docker daemon. PostgreSQL 16.15 runs on port 54329.
- Packages: `oidc-client-ts` 3.5.0, `jose` 6.3.1.
- The Hocuspocus provider sends a `token` option, and `onAuthenticate` receives it. Hocuspocus checks it once per connection.
