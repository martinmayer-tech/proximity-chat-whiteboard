# Execution Plan - Board membership

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000095-board-membership
**Version:** 0.76.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-board-access.md](requirements/req-001-board-access.md) | Board access |
| [req-002-invites-and-members.md](requirements/req-002-invites-and-members.md) | Invites and members |
| [req-003-agent-membership.md](requirements/req-003-agent-membership.md) | Agent membership |
| [req-004-member-page.md](requirements/req-004-member-page.md) | Member page |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | performance | Queries that decide access for a known member | 1 indexed query | storage test |

## API Summary

| Method | Path | Caller |
|--------|------|--------|
| GET | `/api/v1/boards/{id}/members` | a member |
| POST | `/api/v1/boards/{id}/members` | a person with an invite |
| DELETE | `/api/v1/boards/{id}/members/{userId}` | the owner |
| POST | `/api/v1/boards/{id}/invites` | the owner |
| DELETE | `/api/v1/boards/{id}/invites` | the owner |

## Data Model Summary

Migration 0004 adds `board_members` and `board_invites`. It changes no existing table.

## Component Interactions

```mermaid
flowchart LR
    P[Person opens a board] --> C{Any member recorded?}
    C -->|no| O[Record as owner, open]
    C -->|yes| M{Is a member?}
    M -->|yes| B[Open]
    M -->|no| R[Refuse not-a-member]
    A[Agent request] --> T{Token owner is a member?}
    T -->|yes| B
    T -->|no| R
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New store methods | `src/sync-server/test/flaky-store.ts`, `src/sync-server/test/test-req-002-revoke-race.test.ts`, `src/sync-server/test/test-req-002-token-expiry.test.ts`, `src/sync-server/test/test-req-001-stream-recheck.test.ts` | U1 |
| Token issue needs membership | `src/sync-server/test/agent-harness.ts`, `src/sync-server/test/test-req-003-token-routes.test.ts` | U3 |
| Two accounts on one board | `src/canvas-web/e2e-auth/` | U4 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/membership.ts | new | U1 |
| src/sync-server/src/storage.ts | 646f59b | U1 |
| src/sync-server/src/server.ts | 646f59b | U1 |
| src/sync-server/src/member-routes.ts | new | U2 |
| src/sync-server/src/token-routes.ts | 646f59b | U3 |
| src/sync-server/src/board-routes.ts | 646f59b | U3 |
| src/sync-server/src/board-events.ts | 646f59b | U3 |
| src/canvas-web/src/App.tsx | 646f59b | U4 |
| src/canvas-web/src/board-name.ts | 646f59b | U4 |
| src/canvas-web/src/notices.ts | 646f59b | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 board access | none | src/sync-server/src/, src/sync-server/migrations/ | 1 | The other units call its store | server.ts |
| U2 invites and members | U1 board access | src/sync-server/src/ | 2 | It edits server.ts | server.ts |
| U3 agent membership | U2 invites and members | src/sync-server/src/ | 3 | It edits server.ts | server.ts |
| U4 member page | U3 agent membership | src/canvas-web/ | 4 | It calls the routes | none |
| U5 living docs | U4 member page | docs/, src/sync-server/docs/, src/canvas-web/docs/, product.yml, .github/workflows/ | 5 | It documents what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The first person to open an existing board belongs to its team | the operator changes the owner with SQL |
| A-002 | Each account keeps one stable `sub` | the person needs a new invite |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
