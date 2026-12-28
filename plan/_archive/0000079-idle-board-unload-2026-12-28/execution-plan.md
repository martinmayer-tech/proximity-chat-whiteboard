# Execution Plan - Idle board unload

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000079-idle-board-unload
**Version:** 0.81.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-idle-unload.md](requirements/req-001-idle-unload.md) | Idle board unload |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| none | - | - | - | - |

## API Summary

No route changes.

## Data Model Summary

No table changes.

## Component Interactions

```mermaid
flowchart LR
    L[Last connection leaves] --> S{Last store succeeded?}
    S -->|no| R[Stay loaded and retry]
    R --> S
    S -->|yes| H{Reset in progress?}
    H -->|yes| W[Wait for its end]
    W --> S
    H -->|no| U[Unload]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Server settings | `src/sync-server/soak/board-soak.test.ts` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/server.ts | aa53be7 | U1 |
| src/sync-server/soak/board-soak.test.ts | aa53be7 | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 idle unload | none | src/sync-server/src/, src/sync-server/test/, src/sync-server/soak/ | 1 | It holds the whole change | none |
| U2 docs | U1 idle unload | docs/, src/sync-server/component.yml, product.yml | 2 | It documents what the unit built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | A socket that vanishes without a close ends within a minute | Hocuspocus closes a silent socket after its timeout, so its board waits that long |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
