# Execution Plan - Voice listener visibility

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000094-voice-listener-visibility
**Version:** 0.75.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-voice-roster.md](requirements/req-001-voice-roster.md) | Voice roster |
| [req-002-printable-names.md](requirements/req-002-printable-names.md) | Printable names |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | security | Every voice peer appears in the voice bar | all peers in voice | roster unit test |

## API Summary

No route change.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    A[awareness states] --> R[voiceRoster]
    R --> V[voice bar list]
    T[token name claim] --> C[cutName] --> P[stamped presence]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `src/canvas-web/src/test-req-001-voice-roster.test.ts` | U1 |
| New test file | `src/board-model/src/test-req-002-printable-names.test.ts` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/voice.ts | 60106ce | U1 |
| src/canvas-web/src/App.tsx | 60106ce | U1 |
| src/board-model/src/presence.ts | 60106ce | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 voice roster | none | src/canvas-web/src/ | 1 | none | none |
| U2 printable names | none | src/board-model/src/presence.ts | 1 | none | none |
| U3 living docs | U1 voice roster, U2 printable names | docs/, src/*/docs/, product.yml | 2 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | People read a short list in the voice bar | a large board needs a collapsed list later. |
| A-002 | The server and page share `cutName` | a stamped name and a read name differ. |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
