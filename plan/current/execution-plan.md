# Execution Plan - Editor input fixes

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000046-editor-input-fixes
**Version:** 0.28.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-refusal-sign-out.md](requirements/req-001-refusal-sign-out.md) | Refusal sign-out |
| [req-002-composing-keys.md](requirements/req-002-composing-keys.md) | Composing keys |
| [req-003-delete-after-edit.md](requirements/req-003-delete-after-edit.md) | Delete after edit |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | security | A bad token still signs the person out | `unauthorised` signs out | REQ-001 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | - | Page behaviour only | 0000046 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    R[refusal reason] -->|unauthorised| O[sign out]
    R -->|other| B[banner only]
    K[editor key] -->|composing| I[ignore]
    K -->|Enter or Escape| C[close editor, canvas takes focus]
    C --> D[Delete removes the selected note]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | none. `createSync` keeps its signature | U1 |
| New test file | `src/canvas-web/src/test-req-001-refusal-sign-out.test.ts`, `e2e/test-req-002-composing-keys.spec.ts`, `e2e/test-req-003-delete-after-edit.spec.ts` | U1 to U3 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/sync.ts | 693a3ec | U1 |
| src/canvas-web/src/notices.ts | 693a3ec | U1 |
| src/canvas-web/src/board-view.ts | 693a3ec | U2, U3 |
| docs/ | 693a3ec | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 refusal sign-out | none | src/canvas-web/src/notices.ts, src/canvas-web/src/sync.ts, src/canvas-web/src/test-req-001-refusal-sign-out.test.ts | 1 | One unit at a time inline | none |
| U2 composing keys | U1 refusal sign-out | src/canvas-web/src/board-view.ts, src/canvas-web/e2e/test-req-002-composing-keys.spec.ts | 2 | U3 edits the same module | board-view.ts |
| U3 delete after edit | U2 composing keys | src/canvas-web/src/board-view.ts, src/canvas-web/e2e/test-req-003-delete-after-edit.spec.ts | 3 | Same module as U2 | board-view.ts |
| U4 living docs | U3 delete after edit | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Browsers set `isComposing` or key code 229 on a composing key | One browser keeps the old fault |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
