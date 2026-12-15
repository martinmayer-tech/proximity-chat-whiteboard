# Execution Plan - Editor text on board switch

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000038-editor-text-on-board-switch
**Version:** 0.45.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-switch-keeps-text.md](requirements/req-001-switch-keeps-text.md) | Switch keeps text |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | reliability | A board switch with no open editor writes nothing | no lost note text | REQ-001 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000038 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    H[hash changes] --> D[sync destroy]
    D --> F[flush: commit editor]
    F --> X[destroy document]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | none. `Sync` gains `beforeDestroy` | U1 |
| New test file | `src/canvas-web/e2e/test-req-001-switch-keeps-text.spec.ts` | U1 to U1 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/sync.ts | 2a491d7 | U1 |
| src/canvas-web/src/board-view.ts | 2a491d7 | U1 |
| src/canvas-web/src/App.tsx | 2a491d7 | U1 |
| docs/ | 2a491d7 | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 switch keeps text | none | src/canvas-web/src/sync.ts, src/canvas-web/src/board-view.ts, src/canvas-web/src/App.tsx, src/canvas-web/e2e/test-req-001-switch-keeps-text.spec.ts | 1 | One unit | none |
| U2 living docs | U1 switch keeps text | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 2 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The provider sends a local update before it closes | the text would reach the offline copy and sync on the next visit |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
