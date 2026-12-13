# Execution Plan - Note edit limits

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000061-note-edit-limits
**Version:** 0.34.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-overlong-note.md](requirements/req-001-overlong-note.md) | Overlong note |
| [req-002-single-walk.md](requirements/req-002-single-walk.md) | Single walk |
| [req-003-single-commit.md](requirements/req-003-single-commit.md) | Single commit |
| [req-004-embed-same-text.md](requirements/req-004-embed-same-text.md) | Embed same text |
| [req-005-line-ends.md](requirements/req-005-line-ends.md) | Line ends |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | performance | `beginTextEdit` on 64,000 items takes under 500 ms | open a long note in under 500 ms | REQ-002 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | board-model functions | `commit` returns false on a second call | 0000061 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    B[beginTextEdit] -->|one walk| S[item runs]
    C[commit next] --> N[CR and CRLF as LF]
    N --> D[changed range]
    D --> A[anchors from runs]
    A --> W[write once]
    W --> X[later commit returns false]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | none. `TextEdit` keeps its shape | U1 |
| New test file | `src/board-model/test/test-req-001-overlong-note.test.ts`, `src/board-model/test/test-req-002-single-walk.test.ts`, `src/board-model/test/test-req-003-single-commit.test.ts`, `src/board-model/test/test-req-004-embed-same-text.test.ts`, `src/board-model/test/test-req-005-line-ends.test.ts` | U1 to U5 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/board-model/src/notes.ts | 865bf9b | U1 to U5 |
| docs/ | 865bf9b | U6 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 overlong note | none | src/board-model/src/notes.ts, src/board-model/test/test-req-001-overlong-note.test.ts | 1 | Units share `notes.ts`, so they run in order | src/board-model/src/notes.ts |
| U2 single walk | U1 overlong note | src/board-model/src/notes.ts, src/board-model/test/test-req-002-single-walk.test.ts | 2 | Units share `notes.ts`, so they run in order | src/board-model/src/notes.ts |
| U3 single commit | U2 single walk | src/board-model/src/notes.ts, src/board-model/test/test-req-003-single-commit.test.ts | 3 | Units share `notes.ts`, so they run in order | src/board-model/src/notes.ts |
| U4 embed same text | U3 single commit | src/board-model/src/notes.ts, src/board-model/test/test-req-004-embed-same-text.test.ts | 4 | Units share `notes.ts`, so they run in order | src/board-model/src/notes.ts |
| U5 line ends | U4 embed same text | src/board-model/src/notes.ts, src/board-model/test/test-req-005-line-ends.test.ts | 5 | Units share `notes.ts`, so they run in order | src/board-model/src/notes.ts |
| U6 living docs | U5 line ends | src/board-model/docs/, src/board-model/component.yml, docs/, product.yml | 6 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The textarea keeps a value past its `maxLength` until the person deletes | a merged note would still refuse. The browser keeps the value and blocks only new input |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
