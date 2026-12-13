# Execution Plan - Outage answers

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000059-outage-answers
**Version:** 0.32.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-key-outage.md](requirements/req-001-key-outage.md) | Key outage |
| [req-002-store-outage.md](requirements/req-002-store-outage.md) | Store outage |
| [req-003-outage-sentence.md](requirements/req-003-outage-sentence.md) | Outage sentence |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | security | A token that fails its checks still gets `unauthorised` | bad tokens keep `unauthorised` | REQ-001 AC-2 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET, POST, PATCH, DELETE | /api/v1/agent-tokens, /api/v1/boards/{id}/notes | 503 `auth-unavailable` when a check can't run | 0000059 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    T[token] --> C{check}
    C -->|token fault| U[unauthorised, sign out]
    C -->|key server or store down| A[auth-unavailable]
    A --> W[WebSocket refusal reason]
    A --> R[route 503]
    W --> P[page sentence, stay signed in]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | none. `AuthUnavailable` is a new error class | U1 |
| New test file | `src/sync-server/test/test-req-001-key-outage.test.ts`, `src/sync-server/test/test-req-002-store-outage.test.ts`, `src/canvas-web/src/test-req-003-outage-sentence.test.ts` | U1 to U3 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/auth.ts | 9bb4a41 | U1 |
| src/sync-server/src/server.ts | 9bb4a41 | U1, U2 |
| src/sync-server/src/board-routes.ts | 9bb4a41 | U2 |
| src/sync-server/src/token-routes.ts | 9bb4a41 | U1 |
| src/canvas-web/src/notices.ts | 9bb4a41 | U3 |
| docs/ | 9bb4a41 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 key outage | none | src/sync-server/src/auth.ts, src/sync-server/src/server.ts, src/sync-server/src/token-routes.ts, src/sync-server/test/test-req-001-key-outage.test.ts | 1 | U2 edits server.ts | server.ts |
| U2 store outage | U1 key outage | src/sync-server/src/server.ts, src/sync-server/src/board-routes.ts, src/sync-server/docs/openapi.yaml, src/sync-server/test/flaky-store.ts, src/sync-server/test/test-req-002-store-outage.test.ts | 2 | Same module as U1 | server.ts |
| U3 outage sentence | U2 store outage | src/canvas-web/src/notices.ts, src/canvas-web/src/test-req-003-outage-sentence.test.ts | 3 | One unit at a time inline | none |
| U4 living docs | U3 outage sentence | src/sync-server/docs/, src/sync-server/component.yml, src/canvas-web/docs/, src/canvas-web/component.yml, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | jose 6 marks token faults with its own error classes | a token fault could read as an outage. The REQ-001 tests cover the main faults |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
