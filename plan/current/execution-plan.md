# Execution Plan - Token checks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000060-token-checks
**Version:** 0.33.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-revoke-mid-request.md](requirements/req-001-revoke-mid-request.md) | Revoke mid-request |
| [req-002-required-expiry.md](requirements/req-002-required-expiry.md) | Required expiry |
| [req-003-revoke-close.md](requirements/req-003-revoke-close.md) | Revoke close |
| [req-004-token-id-path.md](requirements/req-004-token-id-path.md) | Token id path |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | security | A revoked token never writes after its revoke answers 204 | no write after a revoke | REQ-001 AC-1 |

## API Summary

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| POST, PATCH, DELETE | /api/v1/boards/{id}/notes, /api/v1/agent-tokens/{id} | 401 after a revoke mid-request. 405 on a wrong method at the token id path | 0000060 |

## Data Model Summary

No schema change.

## Component Interactions

```mermaid
flowchart LR
    R[write request] --> C1{agent check}
    C1 --> B[read body]
    B --> C2{second check}
    C2 -->|revoked| U[401 unauthorised]
    C2 -->|live| E[edit board]
    V[revoke] --> W[close socket 4401]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Interface change | none. The routes keep their shapes | U1 |
| New test file | `src/sync-server/test/test-req-001-revoke-mid-request.test.ts`, `src/sync-server/test/test-req-002-required-expiry.test.ts`, `src/sync-server/test/test-req-003-revoke-close.test.ts`, `src/sync-server/test/test-req-004-token-id-path.test.ts` | U1 to U4 |
| Workflow job or step edit | none | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/board-routes.ts | ec62585 | U1 |
| src/sync-server/src/auth.ts | ec62585 | U2 |
| src/sync-server/src/server.ts | ec62585 | U3 |
| src/sync-server/src/token-routes.ts | ec62585 | U4 |
| docs/ | ec62585 | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 revoke mid-request | none | src/sync-server/src/board-routes.ts, src/sync-server/test/test-req-001-revoke-mid-request.test.ts | 1 | Units share the harness in `test/`, so they run in order | `src/sync-server/test/` |
| U2 required expiry | U1 revoke mid-request | src/sync-server/src/auth.ts, src/sync-server/src/agent-tokens.ts, src/sync-server/test/person-tokens.ts, src/sync-server/test/test-req-002-required-expiry.test.ts | 2 | Units share the harness in `test/`, so they run in order | `src/sync-server/test/` |
| U3 revoke close | U2 required expiry | src/sync-server/src/server.ts, src/sync-server/test/test-req-003-revoke-close.test.ts | 3 | Units share the harness in `test/`, so they run in order | `src/sync-server/test/` |
| U4 token id path | U3 revoke close | src/sync-server/src/token-routes.ts, src/sync-server/docs/openapi.yaml, src/sync-server/test/test-req-004-token-id-path.test.ts | 4 | Units share the harness in `test/`, so they run in order | `src/sync-server/test/` |
| U5 living docs | U4 token id path | src/sync-server/docs/, src/sync-server/component.yml, docs/, product.yml | 5 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Keycloak always sets `exp` on access tokens | people would get refused. Keycloak sets `exp` on every access token |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
