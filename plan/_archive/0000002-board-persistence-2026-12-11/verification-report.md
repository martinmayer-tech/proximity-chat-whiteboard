---
title: "Verification Report - 0000002-board-persistence"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000002-board-persistence

## What ran

- PostgreSQL 16.15 from host binaries on 127.0.0.1:54329, run as user `postgres` with `trust` auth. Each check used a fresh database.
- `sync-server` on the host with `DATABASE_URL` set: `node --experimental-strip-types src/main.ts`.
- `scripts/board-smoke.ts` as a Node.js Hocuspocus client, and a timing script in the scratchpad.
- `sync-server` in memory mode on port 1234 and the Vite dev server on 127.0.0.1:5173.
- Headless Chromium through a Playwright script in the scratchpad, with the sync socket routed so it could be cut.
- `docker compose config`. The session has no Docker daemon, so the stack did not start (ADR-0004).
- The agent stopped each process with SIGTERM afterwards and dropped the test databases.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 board survives a restart | Client write, SIGTERM, restart, client read | verified | `board-smoke write` returned ok. After the stop, `board_documents` held one 158-byte row for `board:smoke`. After the restart, `board-smoke read` found the note |
| REQ-001 | AC-2 migrations run once | Two starts on one database, then a query | verified | `schema_migrations` held one row, `0001`. The log held one `migrated` line across both starts |
| REQ-001 | AC-3 database down at start | `DATABASE_URL` at port 1 | verified | Exit code 1. The output held a level 50 line and no `postgres://` text |
| REQ-001 | NFR 500-note load under 1 s | Seed 500 notes in PostgreSQL, time three client loads | verified | 99 ms for the first load from PostgreSQL, then 81 ms and 59 ms |
| REQ-001 | Memory mode warning | Start with no `DATABASE_URL` | verified | One level 40 line: `DATABASE_URL is unset, so boards live only in memory` |
| REQ-002 | AC-1 notes show offline | Browser click-through | verified | Added `alpha` and `beta`, cut the socket, and reloaded. The page showed both notes and the **Disconnected, retrying** banner. Screenshot checked |
| REQ-002 | AC-2 offline edits merge | Browser click-through | verified | Added `gamma` while cut, then opened the socket. The banner hid, and a second browser listed `alpha`, `beta`, and `gamma` |
| REQ-003 | AC-1 Compose starts storage | `docker compose config` | verified | `postgres:16-alpine`, no ports, volume `pgdata`, a `pg_isready` healthcheck. `sync-server` waits for a healthy `postgres` and gets a URL with no password |
| REQ-003 | AC-2 CI uses PostgreSQL | PR workflow run | not-verifiable | The session cannot run GitHub Actions. The P4 CI wait checks the unit job with its `postgres:16` service and the compose restart step |
