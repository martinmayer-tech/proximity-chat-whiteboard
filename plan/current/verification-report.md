---
title: "Verification Report - 0000030-agent-tokens"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000030-agent-tokens

## What ran

- Vitest for `sync-server` in Node, against a real Hocuspocus server, a local key set server in place of Keycloak, and PostgreSQL 16.
- The routes over real HTTP with `fetch`, and agents and people as real Hocuspocus providers.
- `main.ts` with an empty, a short, and a valid `AGENT_TOKEN_SECRET`.
- Mutation runs without the read-only line and without the revoke close.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 request rules | Unit run | verified | `test-req-001-token-rules.test.ts:20` passes for seven bad requests |
| REQ-001 | AC-2 sign and verify | Unit run | verified | `test-req-001-token-rules.test.ts:34` passes. Another secret and an expired token throw `Unauthorised` |
| REQ-001 | AC-3 scope and kind | Unit run | verified | `test-req-001-token-rules.test.ts:50` passes |
| REQ-002 | AC-1 to AC-3 | Store run | verified | `test-req-002-token-store.test.ts:25`, `:41`, and `:52` pass on the memory store and on PostgreSQL |
| REQ-003 | AC-1 issue and list | HTTP run | verified | `test-req-003-token-routes.test.ts:50` passes |
| REQ-003 | AC-2 refusals | HTTP run | verified | `test-req-003-token-routes.test.ts:69` passes for 401, 400, 413, 403, 405, 409, and 503 |
| REQ-003 | AC-3 owner only | HTTP run | verified | `test-req-003-token-routes.test.ts:92` passes |
| REQ-004 | AC-1 scope | WebSocket run | verified | `test-req-004-agent-connections.test.ts:86` passes. `board:beta` refuses with `unauthorised` |
| REQ-004 | AC-2 read only | WebSocket run | verified | `test-req-004-agent-connections.test.ts:101` passes, and fails without the read-only line |
| REQ-004 | AC-3 revocation | WebSocket run | verified | `test-req-004-agent-connections.test.ts:118` passes. The close took 2 ms |
| NFR-001 | Revoke closes within 1 second | WebSocket run | verified | As REQ-004 AC-3 |

`main.ts` logs `agentTokens` `off` for an empty secret and `on` for a valid one. A short secret stops startup, and the error omits the value.
