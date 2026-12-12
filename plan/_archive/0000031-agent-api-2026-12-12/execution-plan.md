# Execution Plan - Agent API

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000031-agent-api
**Version:** 0.17.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-api-rules.md](requirements/req-001-api-rules.md) | Route rules, request rules, and the rate cap |
| [req-002-note-routes.md](requirements/req-002-note-routes.md) | The note routes |
| [req-003-event-stream.md](requirements/req-003-event-stream.md) | The event stream |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Performance | REST edit to a connected person | Under 500 ms | Vitest with a real provider, REQ-002 |
| NFR-002 | Performance | Change to a stream message | Under 500 ms | Vitest with a real stream, REQ-003 |

## API Summary

`src/sync-server/docs/openapi.yaml` holds the spec.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | /api/v1/boards/{id}/notes | List the board's notes | 0000031 |
| POST | /api/v1/boards/{id}/notes | Add a note | 0000031 |
| PATCH | /api/v1/boards/{id}/notes/{noteId} | Change a note's text or position | 0000031 |
| DELETE | /api/v1/boards/{id}/notes/{noteId} | Delete a note | 0000031 |
| GET (WebSocket) | /api/v1/boards/{id}/events | Stream the note list | 0000031 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    A[Agent] -->|bearer agent token| R[note routes]
    A -->|upgrade with bearer| E[event stream]
    R --> C[checkAgent]
    E --> C
    R --> Y[board copy and size cap]
    Y --> D[direct connection]
    D --> B[board document]
    B --> P[people on Hocuspocus]
    B --> E
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | none. Existing routes and the Hocuspocus upgrade keep their paths | - |
| New test file | `src/sync-server/test/test-req-001-api-rules.test.ts` to `test-req-003-event-stream.test.ts`. The vitest glob picks them up | U1 to U3 |
| Workflow job or step edit | none found | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/server.ts | 1a17e76 | U2, U3 |
| src/sync-server/src/token-routes.ts | 1a17e76 | U2 |
| src/sync-server/src/limits.ts | 1a17e76 | U2 |
| src/sync-server/docs/, docs/ | 1a17e76 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 API rules | none | src/sync-server/src/board-api.ts, src/sync-server/test/test-req-001-api-rules.test.ts | 1 | The routes and stream use it | none |
| U2 note routes | U1 API rules | src/sync-server/src/board-routes.ts, src/sync-server/src/server.ts, src/sync-server/test/test-req-002-note-routes.test.ts | 2 | It reads the rules | server.ts with U3 |
| U3 event stream | U2 note routes | src/sync-server/src/board-events.ts, src/sync-server/src/server.ts, src/sync-server/package.json, pnpm-lock.yaml, src/sync-server/test/test-req-003-event-stream.test.ts | 3 | It edits server.ts after U2 | server.ts with U2 |
| U4 living docs | U3 event stream | src/sync-server/docs/, src/sync-server/component.yml, docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | A direct connection disconnect stores the board and leaves other connections open | REQ-002 AC-1 fails, because the person loses the board |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
