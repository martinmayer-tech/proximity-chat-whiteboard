# Execution Plan - HTTP body limits

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000062-http-body-limits
**Version:** 0.35.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-oversized-body.md](requirements/req-001-oversized-body.md) | Oversized body |
| [req-002-text-unit.md](requirements/req-002-text-unit.md) | Text unit |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | reliability | Every oversized body up to 1 MiB gets 413, in 20 tries of 20 in a test | 413 on each oversized body | REQ-001 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| POST, PATCH | /api/v1/agent-tokens, /api/v1/boards/{id}/notes | 413 on each oversized body | 0000062 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    R[request body] --> C{size}
    C -->|under the cap| P[parse JSON]
    C -->|over the cap| D[drain without storing]
    D -->|ends under 1 MiB| E[413 body-too-large]
    D -->|passes 1 MiB| X[close the connection]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | none. The routes keep their shapes | U1 |
| New test file | `src/sync-server/test/test-req-001-oversized-body.test.ts`, `src/sync-server/test/test-req-002-text-unit.test.ts` | U1 to U2 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/http.ts | f222d88 | U1 |
| src/sync-server/docs/openapi.yaml | f222d88 | U2 |
| src/agent-mcp/src/tools.ts | f222d88 | U2 |
| docs/ | f222d88 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 oversized body | none | src/sync-server/src/http.ts, src/sync-server/test/test-req-001-oversized-body.test.ts | 1 | Units share the harness in `test/`, so they run in order | src/sync-server/test/ |
| U2 text unit | U1 oversized body | src/sync-server/docs/openapi.yaml, src/agent-mcp/src/tools.ts, src/sync-server/test/test-req-002-text-unit.test.ts | 2 | Units share the harness in `test/`, so they run in order | src/sync-server/test/ |
| U3 living docs | U2 text unit | src/sync-server/docs/, src/sync-server/component.yml, src/agent-mcp/docs/, src/agent-mcp/component.yml, docs/, product.yml | 3 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Clients wait for the response while they send | a client that stops reading would still see a reset past 1 MiB. Fetch and curl read while they send |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
