# Execution Plan - Board history compaction

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000077-board-history-compaction
**Version:** 0.62.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-history-reset.md](requirements/req-001-history-reset.md) | History reset |
| [req-002-stale-client-recovery.md](requirements/req-002-stale-client-recovery.md) | Stale client recovery |
| [req-003-history-archive.md](requirements/req-003-history-archive.md) | History archive |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | performance | Soak heap stays flat | last-quarter mean within 4 MiB of second-quarter mean | soak heap samples |
| NFR-002 | performance | A reset blocks updates briefly | under 1 second for 300 notes | integration test timing |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| WS close | Hocuspocus socket, event stream | 4409 `board-reset` | 0000077 |

## Data Model Summary

New table `board_history_archive (id bigserial, name text, state bytea, archived_at timestamptz)`. Additive. `board_documents` keeps its columns.

## Component Interactions

```mermaid
flowchart LR
    C[canvas-web] -->|updates| S[sync-server]
    S -->|rebuild, ratio| B[board-model]
    S -->|archive and store| P[(PostgreSQL)]
    S -->|4409 board-reset| C
    C -->|reapplyNotes| B
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `src/board-model/test/test-req-001-board-rebuild.test.ts` | U1 |
| New test file | `src/sync-server/test/test-req-001-history-reset.test.ts` | U2 |
| New test file | `src/sync-server/test/test-req-002-stale-refusal.test.ts` | U2 |
| New test file | `src/sync-server/test/test-req-003-history-archive.test.ts` | U2 |
| New test file | `src/canvas-web/src/test-req-002-reset-recovery.test.ts` | U3 |
| Migration list change | `src/sync-server/test/test-req-001-durable-boards.test.ts` | U2 |
| beforeSync change | `src/sync-server/test/test-req-002-size-refusal.test.ts` | U2 |
| Soak check change | `src/sync-server/soak/board-soak.test.ts` | U4 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/board-model/src/notes.ts | cd75ab2 | U1 |
| src/board-model/src/index.ts | 1e91ad8 | U1 |
| src/board-model/src/history.ts | new | U1 |
| src/sync-server/src/server.ts | 5d956bb | U2 |
| src/sync-server/src/storage.ts | 7b3b390 | U2 |
| src/sync-server/src/board-events.ts | 3714b99 | U2 |
| src/sync-server/src/settings.ts | 5d956bb | U2 |
| src/sync-server/src/history.ts | new | U2 |
| src/sync-server/migrations/0003-create-board-history-archive.sql | new | U2 |
| src/canvas-web/src/sync.ts | 5d956bb | U3 |
| src/canvas-web/src/App.tsx | 5d956bb | U3 |
| src/canvas-web/src/notices.ts | ef1997d | U3 |
| src/sync-server/soak/board-soak.test.ts | 113f8a6 | U4 |
| src/sync-server/soak/soak-clients.ts | 113f8a6 | U4 |
| src/sync-server/soak/soak-settings.ts | 113f8a6 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 board rebuild | none | src/board-model/ | 1 | Every other unit imports it | none |
| U2 server reset | U1 board rebuild | src/sync-server/src/, src/sync-server/migrations/, src/sync-server/test/ | 2 | none | PostgreSQL test database |
| U3 client recovery | U1 board rebuild | src/canvas-web/src/ | 2 | none | none |
| U4 soak | U2 server reset | src/sync-server/soak/ | 3 | It needs the server reset | PostgreSQL test database |
| U5 living docs | U4 soak | src/*/docs/, src/*/component.yml, docs/, quirks.md, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | A 300-note reset takes under 1 second | clients reconnect more slowly |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
