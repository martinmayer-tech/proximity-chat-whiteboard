# Execution Plan - Durable stores

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000057-durable-stores
**Version:** 0.29.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-store-retry.md](requirements/req-001-store-retry.md) | Store retry |
| [req-002-stop-result.md](requirements/req-002-stop-result.md) | Stop result |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | reliability | A failed store never drops the board from memory while the server runs | zero lost edits after a short outage | REQ-001 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | - | Storage behaviour only. The routes keep their contract | 0000057 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    E[edit] --> S[store]
    S -->|fails| U[unstored set]
    U --> G[unload guard keeps the board]
    T[retry timer] --> S
    S -->|succeeds| L[unload]
    D[stop] -->|unstored left| X[exit 1]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | `destroy()` returns the boards it could not store. Existing callers ignore the result | U1 |
| New test file | `src/sync-server/test/test-req-001-store-retry.test.ts`, `src/sync-server/test/test-req-002-stop-result.test.ts` | U1 to U2 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/server.ts | 7f2b5a9 | U1, U2 |
| src/sync-server/src/main.ts | 7f2b5a9 | U2 |
| docs/ | 7f2b5a9 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 store retry | none | src/sync-server/src/server.ts, src/sync-server/test/test-req-001-store-retry.test.ts | 1 | U2 edits the same module | server.ts |
| U2 stop result | U1 store retry | src/sync-server/src/server.ts, src/sync-server/src/main.ts, src/sync-server/test/test-req-002-stop-result.test.ts | 2 | Same module as U1 | server.ts |
| U3 living docs | U2 stop result | src/sync-server/docs/, src/sync-server/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Hocuspocus keeps `failedStores` and `retryFailedStores` in 4.x | a minor update breaks the retry, and the REQ-001 test catches it |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
