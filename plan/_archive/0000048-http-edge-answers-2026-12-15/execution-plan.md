# Execution Plan - HTTP edge answers

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000048-http-edge-answers
**Version:** 0.44.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-api-upgrade.md](requirements/req-001-api-upgrade.md) | API upgrade |
| [req-002-absolute-form.md](requirements/req-002-absolute-form.md) | Absolute form |
| [req-003-no-store-edges.md](requirements/req-003-no-store-edges.md) | No-store edges |
| [req-004-spec-415.md](requirements/req-004-spec-415.md) | Spec 415 |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | reliability | The board WebSocket on the root path still upgrades | board sync unaffected | REQ-001 AC-2 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| none | none | none | 0000048 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    R[request] --> P[read path]
    P --> U{upgrade}
    U -->|events| S[event stream]
    U -->|other /api/| N[404 JSON no-store]
    U -->|root| H[Hocuspocus]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | none. The spec lists 415 on two routes | U1 |
| New test file | `src/sync-server/test/test-req-001-api-upgrade.test.ts`, `src/sync-server/test/test-req-002-absolute-form.test.ts`, `src/sync-server/test/test-req-003-no-store-edges.test.ts`, `src/sync-server/test/test-req-004-spec-415.test.ts` | U1 to U4 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/server.ts | 9b23944 | U1, U3 |
| src/sync-server/src/http.ts | 9b23944 | U2, U3 |
| src/sync-server/src/board-events.ts | 9b23944 | U1, U3 |
| src/sync-server/docs/openapi.yaml | 9b23944 | U4 |
| docs/ | 9b23944 | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 api upgrade | none | src/sync-server/src, src/sync-server/test/test-req-001-api-upgrade.test.ts | 1 | Units share `server.ts` or `http.ts`, so they run in order | src/sync-server/src/server.ts |
| U2 absolute form | U1 api upgrade | src/sync-server/src, src/sync-server/test/test-req-002-absolute-form.test.ts | 2 | Units share `server.ts` or `http.ts`, so they run in order | src/sync-server/src/server.ts |
| U3 no-store edges | U2 absolute form | src/sync-server/src, src/sync-server/test/test-req-003-no-store-edges.test.ts | 3 | Units share `server.ts` or `http.ts`, so they run in order | src/sync-server/src/server.ts |
| U4 spec 415 | U3 no-store edges | src/sync-server/src, src/sync-server/test/test-req-004-spec-415.test.ts | 4 | Units share `server.ts` or `http.ts`, so they run in order | src/sync-server/src/server.ts |
| U5 living docs | U4 spec 415 | src/sync-server/docs/, src/sync-server/component.yml, docs/, product.yml | 5 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Board sync uses the root path only | a client on another path would get 404 under `/api/` only |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
