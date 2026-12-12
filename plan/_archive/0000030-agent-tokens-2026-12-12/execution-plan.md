# Execution Plan - Agent tokens

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000030-agent-tokens
**Version:** 0.16.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| none | - | - |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-001-token-rules.md](requirements/req-001-token-rules.md) | Request rules, signing, verification, and scope |
| [req-002-token-store.md](requirements/req-002-token-store.md) | Migration 0002 and the token stores |
| [req-003-token-routes.md](requirements/req-003-token-routes.md) | Issue, list, and revoke routes |
| [req-004-agent-connections.md](requirements/req-004-agent-connections.md) | Agent tokens on the WebSocket |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Security | Time from revoke to closed connection | Under 1 second | Vitest with a real provider, REQ-004 |

## API Summary

`src/sync-server/docs/openapi.yaml` holds the spec.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| POST | /api/v1/agent-tokens | Issue a token for the caller | 0000030 |
| GET | /api/v1/agent-tokens | List the caller's token records | 0000030 |
| DELETE | /api/v1/agent-tokens/{id} | Revoke one of the caller's tokens | 0000030 |

## Data Model Summary

New table `agent_tokens`, owned by `sync-server`. See `src/sync-server/docs/migrations/proposed-create-agent-tokens.md`.

## Component Interactions

```mermaid
flowchart LR
    P[Person with Keycloak token] -->|/api/v1/agent-tokens| R[token routes]
    R --> T[agent_tokens]
    R -->|revoke| C[open agent connections]
    A[Agent with agent token] -->|WebSocket| H[onAuthenticate]
    H -->|HS256| V[verifyAgentToken]
    V --> T
    H -->|RS256| K[Keycloak check]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Output change | `test-req-001-durable-boards.test.ts` reads `schema_migrations`. A new migration adds one row | U2 |
| New test file | `src/sync-server/test/test-req-001-token-rules.test.ts` to `test-req-004-agent-connections.test.ts`. The vitest glob picks them up | U1 to U4 |
| Workflow job or step edit | none found | - |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/sync-server/src/auth.ts | 095fbbb | U1, U4 |
| src/sync-server/src/storage.ts | 095fbbb | U2 |
| src/sync-server/src/server.ts, src/sync-server/src/main.ts | 095fbbb | U3, U4 |
| src/sync-server/docs/, docs/ | 095fbbb | U5 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 token rules | none | src/sync-server/src/agent-tokens.ts, src/sync-server/test/test-req-001-token-rules.test.ts | 1 | The other units use it | none |
| U2 token store | U1 token rules | src/sync-server/src/token-store.ts, src/sync-server/src/storage.ts, src/sync-server/migrations/0002-create-agent-tokens.sql, src/sync-server/test/test-req-002-token-store.test.ts | 2 | It stores the record type | storage.ts |
| U3 token routes | U2 token store | src/sync-server/src/token-routes.ts, src/sync-server/src/server.ts, src/sync-server/src/main.ts, src/sync-server/docs/openapi.yaml, src/sync-server/test/test-req-003-token-routes.test.ts | 3 | It calls the store | server.ts with U4 |
| U4 agent connections | U3 token routes | src/sync-server/src/server.ts, src/sync-server/test/test-req-004-agent-connections.test.ts | 4 | It edits server.ts after U3 | server.ts with U3 |
| U5 living docs | U4 agent connections | src/sync-server/docs/, src/sync-server/component.yml, docs/, product.yml | 5 | It describes what the units built | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Hocuspocus applies `connectionConfig.readOnly` from `onAuthenticate` to every update of that connection | A read token could edit. REQ-004 AC-2 checks it |

## Open Questions

| ID | Question | Blocking |
|----|----------|----------|
| none | - | - |
