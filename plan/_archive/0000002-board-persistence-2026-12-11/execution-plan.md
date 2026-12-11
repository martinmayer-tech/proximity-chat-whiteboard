# Execution Plan - Board persistence

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000002-board-persistence
**Version:** 0.2.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-durable-boards.md](requirements/req-001-durable-boards.md) | Store and load boards in PostgreSQL with start-time migrations |
| [req-002-offline-copy.md](requirements/req-002-offline-copy.md) | Keep a y-indexeddb copy of each board in the browser |
| [req-003-stack-storage.md](requirements/req-003-stack-storage.md) | PostgreSQL 16 in Compose and CI |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Durability | Edits kept across a clean stop | 100% | Integration test REQ-001 AC-1 |
| NFR-002 | Durability | Edits lost on a crash | At most 10 s | `maxDebounce` 10000 ms in code review |
| NFR-003 | Performance | 500-note board load from PostgreSQL | Under 1 s | Vitest integration test timing |
| NFR-004 | Security | Database credential in the repo | None | Compose and workflow review in P3 |

## API Summary

No HTTP API change. `GET /healthz` stays. No OpenAPI spec applies.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /healthz | Returns `ok` | sync-server |

## Data Model Summary

The full schema is in `src/sync-server/docs/data-contract.md`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| board_documents | sync-server | name, state, updated_at | none |
| schema_migrations | sync-server | id, applied_at | none |
| Offline copy | canvas-web | IndexedDB store per board name | none |

## Component Interactions

```mermaid
flowchart LR
    W[canvas-web] -->|Hocuspocus WebSocket| S[sync-server]
    W -->|y-indexeddb| I[(IndexedDB)]
    S -->|pg| P[(PostgreSQL 16)]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Public interface change | `createSyncServer` in test-req-002-sync-server.test.ts and test-req-002-origin.test.ts. The new `database` option is optional, so both stay valid | U1 |
| Output change | `src/main.ts` in test-req-002-error-log.test.ts. The memory-mode warning adds a line before listen | U1 |
| Schema or data shape change | none found for `board_documents` | U1 |
| New test file | none found. `src/sync-server/vitest.config.ts` includes `test/**/*.test.ts`. Playwright reads `src/canvas-web/playwright.config.ts` | U1, U2 |
| Workflow job or step edit | `.github/workflows/app-ci.yml` jobs unit and compose | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/server.ts, src/sync-server/src/main.ts, src/sync-server/package.json | 78477fa | U1 |
| src/sync-server/src/storage.ts, src/sync-server/migrations/ | new | U1 |
| src/canvas-web/src/sync.ts, src/canvas-web/package.json, src/canvas-web/playwright.config.ts | 78477fa | U2 |
| docker-compose.yml, .github/workflows/app-ci.yml | 78477fa | U3 |
| pnpm-lock.yaml | 78477fa | U1, U2 |
| src/sync-server/docs/data-contract.md, src/sync-server/component.yml, src/canvas-web/component.yml, docs/architecture-overview.md, docs/about.md, product.yml | 78477fa | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 durable boards | none | src/sync-server/src/, src/sync-server/test/, src/sync-server/migrations/, src/sync-server/package.json | 1 | The offline merge and the stack need its storage | pnpm-lock.yaml |
| U2 offline copy | U1 durable boards | src/canvas-web/src/, src/canvas-web/e2e/, src/canvas-web/package.json | 2 | It shares the lock file and port 1234 with U1 | pnpm-lock.yaml, port:1234, port:5173 |
| U3 stack storage | U1 durable boards | docker-compose.yml, .github/workflows/app-ci.yml | 2 | none | none |
| U4 living docs | U2 offline copy, U3 stack storage | src/*/docs/, src/*/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | GitHub-hosted runners start a `postgres:16` service container | CI installs PostgreSQL from apt |
| A-002 | `page.routeWebSocket` blocks the sync socket in Playwright 1.66 | The offline test stops the sync-server instead |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
