# Execution Plan - Audit fixes

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000091-audit-fixes
**Version:** 0.71.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-session-continuity.md](requirements/req-001-session-continuity.md) | Session continuity |
| [req-002-reset-safety.md](requirements/req-002-reset-safety.md) | Reset safety |
| [req-003-smooth-drawing.md](requirements/req-003-smooth-drawing.md) | Smooth drawing |
| [req-004-relay-guard.md](requirements/req-004-relay-guard.md) | Relay guard |
| [req-005-hostile-notes.md](requirements/req-005-hostile-notes.md) | Hostile notes |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | quality | Coverage stays over each floor | the floors | V8 coverage |

## API Summary

No route change.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    P[Page renews token] -->|sendToken| S[sync-server onTokenSync]
    S -->|same user| T[Move expiry timer]
    S -->|other user or bad token| X[Close socket]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test files | `src/sync-server/test/` | U1 |
| New test files | `src/canvas-web/src/` | U2 |
| New test file | `src/canvas-web/src/` | U3 |
| New test file | `src/board-model/test/` | U4 |
| New test file | `src/canvas-web/src/test-req-004-relay-guard.test.ts` | U5 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/server.ts | 4a06ac0 | U1 |
| src/sync-server/src/history.ts | 4a06ac0 | U1 |
| src/canvas-web/src/voice.ts | 4a06ac0 | U2 |
| src/canvas-web/src/App.tsx | 4a06ac0 | U2 |
| src/canvas-web/src/board-view.ts | 4a06ac0 | U3 |
| src/board-model/src/history.ts | 4a06ac0 | U4 |
| docker-compose.yml | 4a06ac0 | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 server safety | none | src/sync-server/src/, src/sync-server/test/ | 1 | none | none |
| U2 page session | none | src/canvas-web/src/App.tsx, src/canvas-web/src/auth.ts, src/canvas-web/src/sync.ts, src/canvas-web/src/voice.ts | 1 | none | none |
| U3 board drawing | none | src/canvas-web/src/board-view.ts | 1 | none | none |
| U4 note rebuild | none | src/board-model/src/history.ts, src/board-model/test/ | 1 | none | none |
| U5 relay guard | none | docker-compose.yml, src/canvas-web/src/test-req-004-relay-guard.test.ts | 1 | none | none |
| U6 docs | U1 server safety, U2 page session, U3 board drawing, U4 note rebuild, U5 relay guard | docs/, src/*/docs/, product.yml | 2 | It documents what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The provider can send a token on an open socket | voice still drops at expiry |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
