# Execution Plan - Voice link recovery

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000036-voice-link-recovery
**Version:** 0.24.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-cancelled-join.md](requirements/req-001-cancelled-join.md) | Cancelled join |
| [req-002-link-rebuild.md](requirements/req-002-link-rebuild.md) | Link rebuild |
| [req-003-signal-pacing.md](requirements/req-003-signal-pacing.md) | Signal pacing |
| [req-004-cache-return.md](requirements/req-004-cache-return.md) | Cache return |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | reliability | No voice step leaves an unhandled promise rejection | 0 rejections | REQ-002 AC-3 |
| NFR-002 | performance | A burst of 96 signals drains under the relay cap | 2.5 seconds | REQ-003 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| WebSocket | ws://{host}:1234 | The page paces its stateless signals under the relay cap | 0000036 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    M[VoiceMesh] -->|signal| P[signal pacer]
    P -->|at most 50 a second| R[sync-server relay]
    E[pageshow persisted] --> S[presence restore]
    E --> M
    F[link failed] --> M
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | `VoiceMesh` takes an optional page event target. Existing callers pass two arguments | U2 |
| Output change | Signals leave through the pacer. The voice end-to-end tests send fewer than 10 at once per link | U3 |
| New test file | `src/canvas-web/src/test-req-001-cancelled-join.test.ts` to `test-req-004-cache-return.test.ts` | U1 to U4 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/voice.ts | 046cc2a | U1 to U4 |
| src/canvas-web/src/sync.ts | 046cc2a | U4 |
| src/sync-server/src/signals.ts | 046cc2a | U3 |
| docs/ | 046cc2a | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 cancelled join | none | src/canvas-web/src/voice.ts, src/canvas-web/src/test-req-001-cancelled-join.test.ts | 1 | Same file as U2 to U4 | voice.ts |
| U2 link rebuild | U1 cancelled join | src/canvas-web/src/voice.ts, src/canvas-web/src/test-req-002-link-rebuild.test.ts | 2 | Same file as U1 | voice.ts |
| U3 signal pacing | U2 link rebuild | src/canvas-web/src/signal-pacer.ts, src/canvas-web/src/voice.ts, src/canvas-web/src/test-req-003-signal-pacing.test.ts | 3 | Same file as U2 | voice.ts |
| U4 cache return | U3 signal pacing | src/canvas-web/src/presence-return.ts, src/canvas-web/src/sync.ts, src/canvas-web/src/voice.ts, src/canvas-web/src/test-req-004-cache-return.test.ts | 4 | Same file as U3 | voice.ts |
| U5 living docs | U4 cache return | src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 5 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Both ends of a failed link see `failed` | The answerer waits for the new offer, which REQ-002 AC-2 covers |
| A-002 | No path renegotiates a live link | A real renegotiation would rebuild the link |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
