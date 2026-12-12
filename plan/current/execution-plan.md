# Execution Plan - Size cap estimate

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000055-size-cap-estimate
**Version:** 0.22.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-weighted-estimate.md](requirements/req-001-weighted-estimate.md) | The weighted size estimate |
| [req-002-full-board-message.md](requirements/req-002-full-board-message.md) | A message limit that fits a full board |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | integrity | No accepted update sequence passes the cap | 0 boards over the cap | REQ-001 AC-1 and AC-2 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| WebSocket | ws://{host}:1234 | Messages up to the cap plus 64 KiB | 0000055 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    C[client] -->|update| B[beforeSync]
    B --> E{estimate under 3/4 cap}
    E -->|yes| A[allow]
    E -->|no| M[measure real size]
    M -->|over cap| X[close 4413]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | The size cap tests near the threshold may measure sooner. Their outcomes stay the same | U1 |
| New test file | `src/sync-server/test/test-req-001-weighted-estimate.test.ts` and `test-req-002-full-board-message.test.ts` | U1, U2 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/limits.ts | cd219c8 | U1 |
| src/sync-server/src/server.ts | cd219c8 | U2 |
| docs/ | cd219c8 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 weighted estimate | none | src/sync-server/src/limits.ts, src/sync-server/test/test-req-001-weighted-estimate.test.ts | 1 | Inline run, one unit at a time | none |
| U2 full board message | U1 weighted estimate | src/sync-server/src/server.ts, src/sync-server/test/test-req-002-full-board-message.test.ts | 2 | Inline run, one unit at a time | none |
| U3 living docs | U2 full board message | src/sync-server/docs/, src/sync-server/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | One struct or delete range adds at most 32 bytes beyond the update | REQ-001 AC-1 fails |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
