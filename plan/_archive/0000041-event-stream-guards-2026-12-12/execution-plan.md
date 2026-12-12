# Execution Plan - Event stream guards

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000041-event-stream-guards
**Version:** 0.21.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-stream-errors.md](requirements/req-001-stream-errors.md) | Stream errors stay in the stream |
| [req-002-stream-frames.md](requirements/req-002-stream-frames.md) | Inbound frames close the stream |
| [req-003-stream-cap.md](requirements/req-003-stream-cap.md) | At most 5 streams per token |
| [req-004-token-cap-race.md](requirements/req-004-token-cap-race.md) | The token cap under parallel issues |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | availability | The server keeps running after any frame on an event stream | 0 process exits | REQ-001 AC-2 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET (upgrade) | /api/v1/boards/{id}/events | A sixth stream per token gets 429 `too-many-streams` | 0000041 |
| POST | /api/v1/agent-tokens | The 409 cap holds under parallel issues | 0000041 |

## Data Model Summary

No schema change. The token store gains one method that counts and creates in one step.

## Component Interactions

```mermaid
flowchart LR
    A[agent] -->|upgrade| E[event streams]
    E -->|over 5 per token| R[429 too-many-streams]
    E -->|frame| X[close 1008 or 1009]
    P[person] -->|POST token| T[token routes]
    T --> S[(token store with owner lock)]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | Existing stream tests open at most 2 streams per token and send no frames | U2, U3 |
| Interface change | `AgentTokenStore` gains `createUnderCap`. `create` stays for the token store tests | U4 |
| New test file | `src/sync-server/test/test-req-001-stream-errors.test.ts` to `test-req-004-token-cap-race.test.ts` | U1 to U4 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/board-events.ts | ddf1225 | U1 to U3 |
| src/sync-server/src/token-routes.ts | ddf1225 | U4 |
| src/sync-server/src/token-store.ts | ddf1225 | U4 |
| src/sync-server/src/storage.ts | ddf1225 | U4 |
| docs/ | ddf1225 | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 stream errors | none | src/sync-server/src/board-events.ts, src/sync-server/test/test-req-001-stream-errors.test.ts | 1 | U2 and U3 edit the same file | board-events.ts |
| U2 stream frames | U1 stream errors | src/sync-server/src/board-events.ts, src/sync-server/test/test-req-002-stream-frames.test.ts | 2 | Same file as U1 | board-events.ts |
| U3 stream cap | U2 stream frames | src/sync-server/src/board-events.ts, src/sync-server/test/test-req-003-stream-cap.test.ts | 3 | Same file as U2 | board-events.ts |
| U4 token cap race | U3 stream cap | src/sync-server/src/token-routes.ts, src/sync-server/src/token-store.ts, src/sync-server/src/storage.ts, src/sync-server/test/test-req-004-token-cap-race.test.ts | 4 | Inline run, one unit at a time | none |
| U5 living docs | U4 token cap race | src/sync-server/docs/, src/sync-server/component.yml, docs/, product.yml | 5 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | `ws` closes a socket after its `error` event | REQ-001 AC-1 fails |
| A-002 | The advisory lock holds until the transaction ends | REQ-004 AC-2 fails |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
