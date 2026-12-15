# Execution Plan - Note text overflow

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000049-note-text-overflow
**Version:** 0.49.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-text-inside-note.md](requirements/req-001-text-inside-note.md) | Text inside note |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | usability | Short note text draws as before | text stays in the note | REQ-001 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000049 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    N[note] --> B[body]
    N --> T[text]
    N --> M[mask shape]
    M -->|clips| T
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | none | U1 |
| New test file | `src/canvas-web/e2e/test-req-001-text-inside-note.spec.ts` | U1 to U1 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/board-view.ts | c0dbb46 | U1 |
| docs/ | c0dbb46 | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 text inside note | none | src/canvas-web/src/board-view.ts, src/canvas-web/e2e/test-req-001-text-inside-note.spec.ts | 1 | One unit | none |
| U2 living docs | U1 text inside note | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 2 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | A PixiJS mask clips text in both renderers | text would still spill |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
