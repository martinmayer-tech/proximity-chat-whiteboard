# Execution Plan - Whiteboard on the service

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000121-whiteboard-on-service
**Version:** 0.85.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-space-tickets.md](requirements/req-001-space-tickets.md) | Space tickets |
| [req-002-board-voice.md](requirements/req-002-board-voice.md) | Board voice |
| [req-003-one-voice-system.md](requirements/req-003-one-voice-system.md) | One voice system |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| none | - | - | - | - |

## API Summary

`POST /api/v1/boards/{id}/space-ticket` is new. `GET /api/v1/turn-credentials` goes.

## Data Model Summary

No table changes.

## Component Interactions

```mermaid
flowchart LR
    P[canvas-web] -->|bearer token| S[sync-server]
    S -->|ticket, removal| X[proximity-server]
    P -->|token and ticket| X
    P <-->|audio| L[LiveKit]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New voice path | The voice specs in `src/canvas-web/e2e`, `e2e-auth`, and `e2e-turn`, as `move-plan.md` lists | U3 |
| Signals go | `src/sync-server/test`, `src/board-model/test` | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/canvas-web/src/App.tsx | main after PR 110 | U2 |
| src/sync-server/src/server.ts | main after PR 110 | U1 |
| .github/workflows/app-ci.yml | main after PR 110 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 server | none | src/sync-server/, src/board-model/ | 1 | none | none |
| U2 page | none | src/canvas-web/src/, build files of canvas-web | 1 | none | none |
| U3 browser tests | none | src/canvas-web/e2e*, playwright configs | 1 | none | none |
| U4 stack | none | docker-compose.yml, .github/, deploy/ | 1 | none | none |
| U5 docs | U1 server, U2 page, U3 browser tests, U4 stack | docs/, component docs | 2 | It documents what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Every board that needs voice has sign-in on | a local stack without sign-in has no voice |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
