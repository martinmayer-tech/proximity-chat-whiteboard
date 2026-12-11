# Changelog (0000002-board-persistence, 11 DEC 2026)

**Feature:** Board persistence
**Version:** 0.2.0
**PR:** [#2](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/2). The north-star skill sets the link in its post-merge commit.

## What changed

- `sync-server` stores each board in PostgreSQL 16 through `pg` and the Hocuspocus database extension. It owns tables `board_documents` and `schema_migrations`.
- Numbered SQL migrations apply at start under an advisory lock. If PostgreSQL is unreachable, the server logs an error and exits 1.
- With `DATABASE_URL` unset, boards live only in memory, and a warning line says so.
- `canvas-web` keeps a y-indexeddb copy of each board. A page shows its notes while the server is unreachable.
- Compose runs `postgres:16-alpine` with volume `pgdata`, `trust` auth, and no host port. CI runs the storage tests against PostgreSQL 16 and checks that a board survives a restart.

## Why

A `sync-server` restart lost every note. The north star needs boards that last and a copy in each browser.

## Deviations

- PostgreSQL uses `trust` auth on private networks, so the repo holds no database password (ADR-0005).
- The PostgreSQL tests skip unless `TEST_DATABASE_URL` holds a URL. CI sets it.
- The document size cap stays deferred. Backlog entry 0000016 tracks it.

## Validation results

- 57 tests pass in a clean clone, with no skips: 21 `board-model`, 13 `canvas-web` unit, 17 `sync-server`, 6 end-to-end.
- A 500-note board loaded from PostgreSQL in 99 ms against a 1 s target.
- The security review found no critical or high issue. `pnpm audit` found no known vulnerabilities.
- REQ-003 AC-2 runs in CI.

## Skipped phases

None
