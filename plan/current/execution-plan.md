# Execution Plan - Multi-replica revoke

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000088-multi-replica-revoke
**Version:** 0.82.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-shared-revoke.md](requirements/req-001-shared-revoke.md) | Shared revoke |
| [req-002-revoke-recovery.md](requirements/req-002-revoke-recovery.md) | Revoke recovery |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| none | - | - | - | - |

## API Summary

No route changes.

## Data Model Summary

No table changes. The channel `board_access` holds no data.

## Component Interactions

```mermaid
flowchart LR
    A[Server A: revoke or removal] --> D[(PostgreSQL commit)]
    D -->|notice| B[Server B closes the connections]
    X[Link lost] --> R[Connect again]
    R --> C[Check every open connection]
    C --> B
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Token store | `src/sync-server/src/storage.ts` | U1 |
| Event streams | `src/sync-server/src/board-events.ts` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/server.ts | 1b6176b | U2 |
| src/sync-server/src/storage.ts | 1b6176b | U1 |
| src/sync-server/src/board-events.ts | 1b6176b | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 notice and listener | none | src/sync-server/src/, src/sync-server/test/ | 1 | U2 uses the listener of U1 | none |
| U2 server closes and catches up | U1 notice and listener | src/sync-server/src/, src/sync-server/test/ | 2 | It needs the listener | none |
| U3 docs | U2 server closes and catches up | docs/, src/sync-server/docs/, src/sync-server/component.yml, product.yml | 3 | It documents what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The notice of one change fits in 8,000 bytes | a longer one fails the removal. A Keycloak user id has 36 characters |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
