# Security Report - Board persistence

**Feature:** 0000002-board-persistence
**Version:** 0.2.0

## Summary

**Overall Risk Assessment:** medium
**Components Reviewed:** sync-server, canvas-web, Compose, app CI workflow
**Review Scope:** the diff against `origin/main`

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-101 | informational | injection | sync-server | Every board query binds the name and state as parameters (`src/sync-server/src/storage.ts`). Migration SQL comes from files in the image, never from input | none | mitigated |
| S-102 | low | injection | sync-server | A client picks the board name that keys a row. `onAuthenticate` checks the name against `^board:[a-z0-9-]{1,64}$` before Hocuspocus loads it (`src/sync-server/src/server.ts`) | none | mitigated |
| S-103 | medium | config | sync-server | A client can grow one stored board without limit across many small messages. Storage now keeps it on disk (carries S-005 of 0000001) | Add a document size cap. Backlog entry 0000016 | open |
| S-104 | low | credentials | Compose and CI | PostgreSQL uses `trust` auth, so any process on the Compose network reaches the database (`docker-compose.yml`, `.github/workflows/app-ci.yml`) | The service publishes no host port, and the repo holds no password. A deployed stack needs a secret and password auth (ADR-0005) | accepted |
| S-105 | low | data-exposure | sync-server | A start log could leak the connection string | `main.ts` logs only `databaseHost`. The AC-3 check found no `postgres://` text in the error output (`src/sync-server/src/main.ts`) | mitigated |
| S-106 | low | data-exposure | canvas-web | Each browser keeps every board it opened in IndexedDB with no expiry. A shared computer keeps that copy (`src/canvas-web/src/sync.ts`) | Boards hold no regulated data and have no sign-in yet. Revisit when sign-in ships | accepted |
| S-107 | low | config | sync-server | With `DATABASE_URL` unset, a deployed server would lose boards on restart | A level 40 warning line names memory mode at start | mitigated |
| S-108 | informational | iac | sync-server | The image copies `migrations/` and still runs as the `node` user (`src/sync-server/Dockerfile`) | none | mitigated |
| S-109 | low | config | Compose and CI | The CI `postgres` service publishes port 5432 on the runner | The runner is single-use and the job holds no secrets | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| `pg` | 8.23.1 | none | none | none |
| `@hocuspocus/extension-database` | 4.10.0 | none | none | none |
| `y-indexeddb` | 9.0.12 | none | none | none |
| Whole workspace (`pnpm audit`) | lock file at this commit | none | none | none |

## Risk Register Cross-Reference

| Risk | Status in code |
|------|----------------|
| R-002 migration race | Mitigated. `pg_advisory_lock` wraps the runner (`src/sync-server/src/storage.ts`) |
| R-003 crash loss | Accepted. `maxDebounce` is 10000 ms (`src/sync-server/src/server.ts`) |
| R-004 board growth | Open as S-103 |
| R-005 password in repo | Mitigated. `trust` auth, no host port |
| R-006 stale offline copy | Mitigated. `listNotes` validates each note on read |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Disk growth | Many small edits to one board | sync-server, PostgreSQL | low | medium | 1 MiB message cap | Document size cap |
| Database access | A process on the Compose network | PostgreSQL | low | medium | No host port | Password auth for deployment |
| Data loss | Crash between stores | sync-server | medium | low | 10 s `maxDebounce`, browser copy merges back | none |

## Recommendations

1. Add a document size cap (backlog 0000016).
2. Use password auth from a secret store before any deployment beyond one machine.
3. Ship sign-in (0000003) before the stack leaves one machine.

No critical or high finding is open.
