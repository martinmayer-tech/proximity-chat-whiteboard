# Execution Plan - API edge fixes

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000035-api-edge-fixes
**Version:** 0.20.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-api-fallback.md](requirements/req-001-api-fallback.md) | The API fallback and health methods |
| [req-002-header-case.md](requirements/req-002-header-case.md) | Header case rules |
| [req-003-memory-boards.md](requirements/req-003-memory-boards.md) | The memory board store |
| [req-004-mcp-url-rules.md](requirements/req-004-mcp-url-rules.md) | URL rules in `agent-mcp` |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| none | - | - | - | - |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| any | /api/{unknown} | 404 `not-found` as JSON | 0000035 |
| GET, HEAD | /healthz | 200 `ok`. Other methods get 405 | 0000035 |

## Data Model Summary

No schema change. Memory mode keeps state in a map, not a table.

## Component Interactions

```mermaid
flowchart LR
    C[client] --> R[routes]
    R -->|no match under /api/| F[404 fallback]
    H[Hocuspocus] --> X[database extension]
    X -->|DATABASE_URL| P[(PostgreSQL)]
    X -->|memory mode| M[memory map]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | Memory boards now outlast their last connection. Tests use fresh board ids, so none expects a reset | U3 |
| New test file | `src/sync-server/test/test-req-001-api-fallback.test.ts` to `test-req-003-memory-boards.test.ts`, and `src/agent-mcp/test/test-req-004-mcp-url-rules.test.ts` | U1 to U4 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/server.ts | 3dadd98 | U1, U3 |
| src/sync-server/src/http.ts | 3dadd98 | U2 |
| src/agent-mcp/src/config.ts | 3dadd98 | U4 |
| docs/ | 3dadd98 | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 API fallback | none | src/sync-server/src/server.ts, src/sync-server/test/test-req-001-api-fallback.test.ts | 1 | U3 edits server.ts | server.ts with U3 |
| U2 header case | U1 API fallback | src/sync-server/src/http.ts, src/sync-server/test/test-req-002-header-case.test.ts | 2 | One server change at a time | none |
| U3 memory boards | U2 header case | src/sync-server/src/server.ts, src/sync-server/src/storage.ts, src/sync-server/test/test-req-003-memory-boards.test.ts | 3 | It edits server.ts after U1 | server.ts with U1 |
| U4 URL rules | U3 memory boards | src/agent-mcp/src/config.ts, src/agent-mcp/test/test-req-004-mcp-url-rules.test.ts | 4 | Inline run, one unit at a time | none |
| U5 living docs | U4 URL rules | src/sync-server/docs/, src/agent-mcp/docs/, component.yml files, docs/, product.yml | 5 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Hocuspocus stores a board before it unloads it | REQ-003 AC-2 fails |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
