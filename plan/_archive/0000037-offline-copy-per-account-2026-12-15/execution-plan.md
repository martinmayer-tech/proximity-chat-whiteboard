# Execution Plan - Offline copy per account

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000037-offline-copy-per-account
**Version:** 0.39.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-copy-name.md](requirements/req-001-copy-name.md) | Copy name |
| [req-002-sign-out-clear.md](requirements/req-002-sign-out-clear.md) | Sign-out clear |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | security | A signed-in page never opens a copy named for another account | no cached notes across accounts | REQ-001 AC-2 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000037 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    S[sign in] --> N[offline:subject:board]
    N --> C[copy opens]
    O[sign out] --> D[delete subject and old copies]
    D --> R[redirect]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | none. `SyncAuth` gains `subject` | U1 |
| New test file | `src/canvas-web/src/test-req-001-copy-name.test.ts`, `src/canvas-web/src/test-req-002-sign-out-clear.test.ts` | U1 to U2 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/sync.ts | 51fc20e | U1 |
| src/canvas-web/src/auth.ts | 51fc20e | U2 |
| src/canvas-web/src/App.tsx | 51fc20e | U1, U2 |
| docs/ | 51fc20e | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 copy name | none | src/canvas-web/src/offline-copy.ts, src/canvas-web/src/sync.ts, src/canvas-web/src/App.tsx, src/canvas-web/src/test-req-001-copy-name.test.ts | 1 | Units share `offline-copy.ts`, so they run in order | src/canvas-web/src/offline-copy.ts |
| U2 sign-out clear | U1 copy name | src/canvas-web/src/offline-copy.ts, src/canvas-web/src/auth.ts, src/canvas-web/src/App.tsx, src/canvas-web/src/test-req-002-sign-out-clear.test.ts | 2 | Units share `offline-copy.ts`, so they run in order | src/canvas-web/src/offline-copy.ts |
| U3 living docs | U2 sign-out clear | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The subject claim stays the same for one account | a new subject starts an empty copy. The server keeps the notes |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
