# Execution Plan - Board view unit tests

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000023-board-view-unit-tests
**Version:** 0.9.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-pointer-input.md](requirements/req-001-pointer-input.md) | Pure hit test, drag start, and drag move |
| [req-002-view-layout.md](requirements/req-002-view-layout.md) | Pure wheel steps, grid layout, and editor box |
| [req-003-note-diff.md](requirements/req-003-note-diff.md) | Pure note diff and a redraw of changed notes only |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | New unit tests | Under 2 s in all | Vitest duration, REQ-001 to REQ-003 |
| NFR-002 | Performance | Notes redrawn after a text edit to one of 200 notes | 1 | Vitest, REQ-003 |

## API Summary

No API change. No OpenAPI spec applies.

## Data Model Summary

No data change. `canvas-web` keeps one PixiJS container per note id in memory.

## Component Interactions

```mermaid
flowchart LR
    E[Pointer, wheel, resize events] --> V[BoardView]
    V --> I[board-input.ts pure functions]
    I --> V
    D[Y.Doc update] --> V
    V -->|diffNotes| R[Redraw added and changed notes]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | `src/canvas-web/e2e/test-req-004-live-notes.spec.ts` and `test-req-003-infinite-canvas` cover drag, edit, and zoom. Behaviour stays the same, so both still pass | U2 |
| New test file | `src/canvas-web/src/test-req-001-pointer-input.test.ts`, `test-req-002-view-layout.test.ts`, `test-req-003-note-diff.test.ts`. The vitest glob `src/**/*.test.ts` picks them up | U1 |
| Workflow job or step edit | none found | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/board-input.ts | new | U1 |
| src/canvas-web/src/board-view.ts | 01f1045 | U2 |
| src/canvas-web/docs/, docs/ | ecc6e11 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 pure functions | none | src/canvas-web/src/board-input.ts, src/canvas-web/src/test-req-00*.test.ts | 1 | Every other unit needs the functions | none |
| U2 board view wiring | U1 pure functions | src/canvas-web/src/board-view.ts | 2 | It calls the functions | port:1234, port:5173 |
| U3 living docs | U2 board view wiring | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | `listNotes` returns notes sorted by id, and that is the draw order | Z-order changes on redraw |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
