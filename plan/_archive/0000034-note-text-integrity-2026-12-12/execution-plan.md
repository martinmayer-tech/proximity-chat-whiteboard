# Execution Plan - Note text integrity

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000034-note-text-integrity
**Version:** 0.19.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-surrogate-safe-text.md](requirements/req-001-surrogate-safe-text.md) | Surrogate-safe diffs and cuts |
| [req-002-merged-text-edit.md](requirements/req-002-merged-text-edit.md) | The merged text edit |
| [req-003-editor-keeps-edits.md](requirements/req-003-editor-keeps-edits.md) | The editor commit |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| none | - | - | - | - |

## API Summary

No HTTP change. `board-model` adds the export `beginTextEdit`.

## Data Model Summary

No schema change. The Yjs note shape stays the same.

## Component Interactions

```mermaid
flowchart LR
    E[note editor] -->|open| B[beginTextEdit]
    E -->|Enter or blur| C[commit]
    C --> T[note Y.Text]
    T --> P[other people]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | none. Existing note tests keep their texts | - |
| New test file | `src/board-model/test/test-req-001-surrogate-safe-text.test.ts`, `test-req-002-merged-text-edit.test.ts`, and `src/canvas-web/e2e/test-req-003-editor-keeps-edits.spec.ts` | U1 to U3 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/board-model/src/notes.ts | 20524bf | U1, U2 |
| src/canvas-web/src/board-view.ts | 20524bf | U3 |
| docs/ | 20524bf | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 surrogate-safe text | none | src/board-model/src/notes.ts, src/board-model/test/test-req-001-surrogate-safe-text.test.ts | 1 | U2 builds on it | notes.ts with U2 |
| U2 merged text edit | U1 surrogate-safe text | src/board-model/src/notes.ts, src/board-model/src/index.ts, src/board-model/test/test-req-002-merged-text-edit.test.ts | 2 | It edits notes.ts after U1 | notes.ts with U1 |
| U3 editor | U2 merged text edit | src/canvas-web/src/board-view.ts, src/canvas-web/e2e/test-req-003-editor-keeps-edits.spec.ts | 3 | It calls U2 | none |
| U4 living docs | U3 editor | src/board-model/docs/, src/canvas-web/docs/, component.yml files, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | A relative position follows its character through remote edits | REQ-002 AC-2 fails |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
