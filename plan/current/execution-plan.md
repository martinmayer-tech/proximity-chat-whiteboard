# Execution Plan - Server hardening

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000083-server-hardening
**Version:** 0.66.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-acknowledged-edits.md](requirements/req-001-acknowledged-edits.md) | Acknowledged edits |
| [req-002-token-expiry.md](requirements/req-002-token-expiry.md) | Token expiry |
| [req-003-bounded-resources.md](requirements/req-003-bounded-resources.md) | Bounded resources |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | security | A socket outlives its token by at most 1 s | 1 s | test with a 1 s token |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| WebSocket | `ws://{host}:1234` | New close reason `token-expired` with code 4401 | 0000083 |
| PATCH | `/api/v1/boards/{id}/notes/{noteId}` | 409 when a reset meets the edit | 0000083 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    T[token exp] --> S[timer per connection]
    S -->|4401 token-expired| W[page]
    W -->|new provider, fresh token| H[sync-server]
    A[agent edit] --> X{inside transact: resetting?}
    X -->|yes| R[409]
    X -->|no| C{size cap}
    C --> L[update lands]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `src/sync-server/test/test-req-001-acknowledged-edits.test.ts` | U1 |
| New test file | `src/sync-server/test/test-req-002-token-expiry.test.ts` | U2 |
| New test file | `src/canvas-web/src/test-req-002-token-expiry-recovery.test.ts` | U2 |
| New test file | `src/sync-server/test/test-req-003-bounded-resources.test.ts` | U3 |
| Relay config edit | `src/canvas-web/src/test-req-003-relay-secret.test.ts` reads the config | U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/server.ts | 076c59b | U1 |
| src/sync-server/src/history.ts | 076c59b | U3 |
| src/sync-server/src/storage.ts | 66a8ae0 | U3 |
| src/sync-server/src/main.ts | 66a8ae0 | U3 |
| src/sync-server/src/settings.ts | 66a8ae0 | U3 |
| src/sync-server/src/board-events.ts | 66a8ae0 | U2 |
| src/canvas-web/src/sync.ts | 66a8ae0 | U2 |
| src/canvas-web/playwright.turn.config.ts | 65e3be1 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 acknowledged edits | none | src/sync-server/src/server.ts, src/sync-server/test/ | 1 | U2 also edits server.ts | server.ts |
| U2 token expiry | U1 acknowledged edits | src/sync-server/src/, src/canvas-web/src/sync.ts | 2 | It edits server.ts after U1 | server.ts |
| U3 bounded resources | U2 token expiry | src/sync-server/src/, src/canvas-web/playwright.turn.config.ts | 3 | It edits main.ts and server.ts after U2 | server.ts |
| U4 living docs | U3 bounded resources | docs/, src/*/docs/, product.yml | 4 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Yjs rethrows an error from inside `transact` | the 409 check needs a pre-check flag |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
