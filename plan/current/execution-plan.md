# Execution Plan - Note deletion

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000027-note-deletion
**Version:** 0.13.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-delete-note.md](requirements/req-001-delete-note.md) | `deleteNote` in `board-model` |
| [req-002-note-selection.md](requirements/req-002-note-selection.md) | Pure selection and key rules |
| [req-003-delete-in-browser.md](requirements/req-003-delete-in-browser.md) | Select and delete in the board view |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | Deletion sync time to a second browser | Under 500 ms at p95 over 10 deletions | Playwright, REQ-003 |

## API Summary

No HTTP API change. No OpenAPI spec applies. `board-model` gains one export.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| Function | `deleteNote(doc, id): boolean` | Removes a note from the board | board-model |

## Data Model Summary

No schema change. A deletion removes an entry from the existing notes map.

## Component Interactions

```mermaid
flowchart LR
    P[Press on note] --> S[selectAt]
    S --> O[Selection outline]
    K[Delete or Backspace] --> A[selectionKey]
    B[Delete note button] --> D[deleteNote]
    A -->|delete| D
    D --> Y[Yjs update]
    Y --> R[Other pages refreshNotes]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | The live notes e2e drag test presses a note, which now also selects it. The drag still moves it | U3 |
| New test file | `src/board-model/test/test-req-001-delete-note.test.ts` and `src/canvas-web/src/test-req-002-note-selection.test.ts`. The vitest globs pick them up | U1, U2 |
| New test file | `src/canvas-web/e2e/test-req-003-delete-in-browser.spec.ts`. The Playwright test folder picks it up | U3 |
| Workflow job or step edit | none found | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/board-model/src/notes.ts, src/board-model/src/index.ts | eb0e7b3 | U1 |
| src/canvas-web/src/board-input.ts | eb0e7b3 | U2 |
| src/canvas-web/src/board-view.ts, src/canvas-web/src/styles.css, src/canvas-web/src/App.tsx | eb0e7b3 | U3 |
| src/board-model/docs/, src/canvas-web/docs/, docs/ | eb0e7b3 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 delete note | none | src/board-model/src/notes.ts, src/board-model/src/index.ts, src/board-model/test/test-req-001-delete-note.test.ts | 1 | none | none |
| U2 selection rules | none | src/canvas-web/src/board-input.ts, src/canvas-web/src/test-req-002-note-selection.test.ts | 1 | none | none |
| U3 delete in browser | U1 delete note, U2 selection rules | src/canvas-web/src/board-view.ts, src/canvas-web/src/styles.css, src/canvas-web/src/App.tsx, src/canvas-web/e2e/test-req-003-delete-in-browser.spec.ts | 2 | It calls both | none |
| U4 living docs | U3 delete in browser | src/board-model/docs/, src/board-model/component.yml, src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | People expect Backspace to delete on macOS keyboards | Backspace deletes by surprise, and no undo exists |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
