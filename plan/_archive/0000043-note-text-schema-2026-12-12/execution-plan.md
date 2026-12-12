# Execution Plan - Note text schema

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000043-note-text-schema
**Version:** 0.25.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-embed-repair.md](requirements/req-001-embed-repair.md) | Embed repair |
| [req-002-exact-text-type.md](requirements/req-002-exact-text-type.md) | Exact text type |
| [req-003-well-formed-text.md](requirements/req-003-well-formed-text.md) | Well-formed text |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | integrity | Every replica reads the same text after a sync | 0 differences | REQ-003 AC-1 to AC-3 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | - | `board-model` rules only. The note routes keep their contract | 0000043 |

## Data Model Summary

No schema change. A note's `text` must be exactly a `Y.Text`, as ADR-0002 meant.

## Component Interactions

```mermaid
flowchart LR
    W[writer] -->|well-formed text| T{plain Y.Text?}
    T -->|yes| R[changed range]
    T -->|has embed| F[whole replace]
    T -->|other type| E[BoardModelError]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | A `Y.XmlText` note leaves `listNotes`. No existing test builds one | U2 |
| New test file | `src/board-model/test/test-req-001-embed-repair.test.ts` to `test-req-003-well-formed-text.test.ts` | U1 to U3 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/board-model/src/notes.ts | cdd6c69 | U1 to U3 |
| docs/ | cdd6c69 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 well-formed text | none | src/board-model/src/notes.ts, src/board-model/test/test-req-003-well-formed-text.test.ts | 1 | Same file as U2 and U3 | notes.ts |
| U2 exact text type | U1 well-formed text | src/board-model/src/notes.ts, src/board-model/test/test-req-002-exact-text-type.test.ts | 2 | Same file as U1 | notes.ts |
| U3 embed repair | U2 exact text type | src/board-model/src/notes.ts, src/board-model/test/test-req-001-embed-repair.test.ts | 3 | Same file as U2 | notes.ts |
| U4 living docs | U3 embed repair | src/board-model/docs/, src/board-model/component.yml, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Format marks don't count as Yjs indexes | REQ-001 AC-1 fails with the bold mark |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
