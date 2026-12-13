# Execution Plan - Size check cost

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000058-size-check-cost
**Version:** 0.30.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-measure-rarely.md](requirements/req-001-measure-rarely.md) | Measure rarely |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | performance | Past 3/4 of the cap, 200 keystrokes cost at most 2 measures while the board has room | at most 2 measures per 200 keystrokes | REQ-001 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | - | Size cap behaviour only. The routes keep their contract | 0000058 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    U[update] --> W{estimate plus weight within the cap?}
    W -->|yes| A[allow, add the weight]
    W -->|no| M[measure]
    M --> R[estimate = measured size]
    R -->|within the cap or shrinks| A
    R -->|past the cap| X[refuse]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | `createSizeCap` takes an optional `onMeasure` callback. Callers that pass none keep their behaviour | U1 |
| New test file | `src/sync-server/test/test-req-001-measure-rarely.test.ts` | U1 to U1 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/limits.ts | 2276480 | U1 |
| docs/ | 2276480 | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 measure rarely | none | src/sync-server/src/limits.ts, src/sync-server/test/test-req-001-measure-rarely.test.ts | 1 | One unit at a time inline | none |
| U2 living docs | U1 measure rarely | src/sync-server/docs/, src/sync-server/component.yml, docs/, product.yml | 2 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The weight of 32 bytes per struct and delete range stays an upper bound (ADR-0030) | a board could pass the cap. The weighted estimate tests guard the bound |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
