# Execution Plan - Archive retention

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000081-archive-retention
**Version:** 0.78.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-archive-limit.md](requirements/req-001-archive-limit.md) | Archive limit |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| none | - | - | - | - |

## API Summary

No route changes.

## Data Model Summary

No table changes. A reset deletes the board's rows past the limit from `board_history_archive`.

## Component Interactions

```mermaid
flowchart LR
    E[Heavy edits] --> R[History reset]
    R --> T[One transaction]
    T --> I[Insert the old state]
    T --> D[Delete rows past the limit]
    T --> S[Store the new state]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Reset transaction | `src/sync-server/test/test-req-003-history-archive.test.ts` | U1 |
| Reset transaction | `src/sync-server/test/test-req-001-storage-faults.test.ts` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/storage.ts | f4743d3 | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 archive limit | none | src/sync-server/src/, src/sync-server/test/ | 1 | U2 documents it | PostgreSQL |
| U2 docs | U1 archive limit | src/sync-server/docs/, src/sync-server/component.yml, docs/, product.yml | 2 | It documents what U1 built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | One instance resets a board | the next reset trims the extra row |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
