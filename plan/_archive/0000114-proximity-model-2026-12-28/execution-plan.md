# Execution Plan - Proximity model

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000114-proximity-model
**Version:** 0.83.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-distance-rules.md](requirements/req-001-distance-rules.md) | Distance rules |
| [req-002-whiteboard-on-model.md](requirements/req-002-whiteboard-on-model.md) | Whiteboard on the model |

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
    W[canvas-web] -->|its distances| M[proximity-model]
    S[proximity-server, later] --> M
    C[proximity-client, later] --> M
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Range rules | `src/canvas-web/src/range.ts`, `src/canvas-web/src/spatial.ts` | U2 |
| Required checks | `src/canvas-web/src/test-req-002-protected-main.test.ts` reads both files, unchanged | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/range.ts | f652ec6 | U2 |
| src/canvas-web/src/spatial.ts | f652ec6 | U2 |
| .github/workflows/app-ci.yml | f652ec6 | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 package | none | src/proximity-model/, .github/, pnpm-lock.yaml | 1 | U2 imports it | none |
| U2 whiteboard | U1 package | src/canvas-web/ | 2 | It needs the package | none |
| U3 docs | U2 whiteboard | docs/, product.yml, src/proximity-model/docs/, src/canvas-web/docs/ | 3 | It documents what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Two dimensions are enough for every app | a third needs a new optional field |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
