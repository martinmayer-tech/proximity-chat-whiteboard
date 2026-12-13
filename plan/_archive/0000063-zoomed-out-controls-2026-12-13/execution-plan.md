# Execution Plan - Zoomed-out controls

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000063-zoomed-out-controls
**Version:** 0.36.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-delete-button-rule.md](requirements/req-001-delete-button-rule.md) | Delete button rule |
| [req-002-zoomed-out-drag.md](requirements/req-002-zoomed-out-drag.md) | Zoomed-out drag |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | usability | The element at a small note's centre is never the delete button | no delete from a press on the note | REQ-002 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000063 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    Z[zoom and note size] --> B[note box on screen]
    B --> R{under 48 px on a side}
    R -->|yes| O[button outside the corner]
    R -->|no| C[button on the corner]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | none | U1 |
| New test file | `src/canvas-web/src/test-req-001-delete-button-rule.test.ts`, `src/canvas-web/e2e/test-req-002-zoomed-out-drag.spec.ts` | U1 to U2 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/board-input.ts | 48cc009 | U1 |
| src/canvas-web/src/board-view.ts | 48cc009 | U1 |
| src/canvas-web/src/styles.css | 48cc009 | U1 |
| docs/ | 48cc009 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 delete button rule | none | src/canvas-web/src/board-input.ts, src/canvas-web/src/board-view.ts, src/canvas-web/src/styles.css, src/canvas-web/src/test-req-001-delete-button-rule.test.ts | 1 | REQ-002 checks the REQ-001 change in a browser | src/canvas-web/src/board-view.ts |
| U2 zoomed-out drag | U1 delete button rule | src/canvas-web/e2e/test-req-002-zoomed-out-drag.spec.ts | 2 | REQ-002 checks the REQ-001 change in a browser | src/canvas-web/src/board-view.ts |
| U3 living docs | U2 zoomed-out drag | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | People aim at a note's centre to drag it | a press at the note's corner could still reach the button. The button now sits outside the note |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
