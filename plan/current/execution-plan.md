# Execution Plan - Sync request caps

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000093-sync-request-caps
**Version:** 0.72.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-sync-request-cap.md](requirements/req-001-sync-request-cap.md) | Sync request cap |
| [req-002-connection-cap.md](requirements/req-002-connection-cap.md) | Connection cap |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | performance | Heap growth under a paused reader | bounded by one board copy per socket | slow-reader test |

## API Summary

No route change.

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    C[client] -->|sync step 1| B{beforeSync}
    B -->|unsent bytes over cap| S[close slow-reader]
    B -->|over rate cap| R[close sync-rate-limited]
    B -->|ok| H[encode board reply]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New test file | `src/sync-server/test/test-req-001-sync-request-cap.test.ts` | U1 |
| New test file | `src/sync-server/test/test-req-002-connection-cap.test.ts` | U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/server.ts | e2427f4 | U1 |
| src/sync-server/src/limits.ts | e2427f4 | U2 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 sync request cap | none | src/sync-server/src/server.ts | 1 | U2 also edits server.ts | server.ts |
| U2 connection cap | U1 sync request cap | src/sync-server/src/server.ts, src/sync-server/src/limits.ts | 2 | It edits server.ts after U1 | server.ts |
| U3 living docs | U2 connection cap | docs/, src/sync-server/docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | An honest page sends one step 1 per board connection | a page that reconnects often meets the cap and reconnects later. |
| A-002 | The `ws` socket exposes `bufferedAmount` | the slow-reader check never fires, and the test fails. |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
