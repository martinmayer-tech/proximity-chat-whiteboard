# Execution Plan - Cursor over overlays

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000051-cursor-over-overlays
**Version:** 0.47.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-cursor-over-editor.md](requirements/req-001-cursor-over-editor.md) | Cursor over editor |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | usability | The cursor still goes when the pointer leaves the board | cursor stays over overlays | REQ-001 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000051 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    P[pointer over editor] --> H[host pointermove]
    H --> W[world point]
    W --> A[awareness cursor]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | none | U1 |
| New test file | `src/canvas-web/e2e/test-req-001-cursor-over-editor.spec.ts` | U1 to U1 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/board-view.ts | 4b20c6e | U1 |
| docs/ | 4b20c6e | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 cursor over editor | none | src/canvas-web/src/board-view.ts, src/canvas-web/e2e/test-req-001-cursor-over-editor.spec.ts | 1 | One unit | none |
| U2 living docs | U1 cursor over editor | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 2 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Overlays sit inside the board host | the cursor would still vanish over them |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
