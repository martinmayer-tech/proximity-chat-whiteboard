# Execution Plan - Voice signalling hardening

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000085-voice-signalling-hardening
**Version:** 0.68.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-signal-bounds.md](requirements/req-001-signal-bounds.md) | Signal bounds |
| [req-002-rebuild-budget.md](requirements/req-002-rebuild-budget.md) | Rebuild budget |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | security | One link holds at most 64 queued candidates | 64 | test with 200 candidates |

## API Summary

No route change.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    S[peer signal] --> A{answer?}
    A -->|state not have-local-offer| D[drop]
    A -->|have-local-offer| R[apply]
    S --> C{candidate, no remote description}
    C -->|queue under 64| Q[queue]
    C -->|queue full| D
    F[link failed] --> B{3 rebuilds in 60 s?}
    B -->|no| N[rebuild]
    B -->|yes| T[timer, then sync]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `src/canvas-web/src/test-req-001-signal-bounds.test.ts` | U1 |
| New test file | `src/canvas-web/src/test-req-002-rebuild-budget.test.ts` | U2 |
| Fake gains `signalingState` | `src/canvas-web/src/voice-fakes.ts` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/voice.ts | 7bd9cab | U1 |
| src/canvas-web/src/voice-fakes.ts | 7bd9cab | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 signal bounds | none | src/canvas-web/src/voice.ts, src/canvas-web/src/voice-fakes.ts | 1 | U2 edits voice.ts | voice.ts |
| U2 rebuild budget | U1 signal bounds | src/canvas-web/src/voice.ts | 2 | It edits voice.ts after U1 | voice.ts |
| U3 living docs | U2 rebuild budget | docs/, src/canvas-web/docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Browsers report `have-local-offer` while an offer waits | real answers get dropped |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
