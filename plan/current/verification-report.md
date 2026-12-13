---
title: "Verification Report - 0000060-token-checks"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000060-token-checks

## What ran

- Vitest for `sync-server` with a held request body, a token with no expiry, a raw WebSocket close, and the token id path.
- The pass 3 probes `p1-oidc.ts`, `p2-slow-body.ts`, and `p3-ws-revoke.ts` against the new build.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 pending write | Unit run | verified | `test-req-001-revoke-mid-request.test.ts:36` passes. The write gets 401, and the board stays empty |
| REQ-001 | AC-2 live write | Unit run | verified | `test-req-001-revoke-mid-request.test.ts:51` passes with 201 |
| REQ-002 | AC-1 person exp | Unit run | verified | `test-req-002-required-expiry.test.ts:17` passes with `unauthorised` |
| REQ-002 | AC-2 agent exp | Unit run | verified | `test-req-002-required-expiry.test.ts:27` passes |
| REQ-003 | AC-1 close 4401 | Unit run | verified | `test-req-003-revoke-close.test.ts:17` passes. The socket closes with 4401 `token-revoked` |
| REQ-004 | AC-1 uppercase id | Unit run | verified | `test-req-004-token-id-path.test.ts:12` passes with 204 |
| REQ-004 | AC-2 wrong method | Unit run | verified | `test-req-004-token-id-path.test.ts:23` passes with 405 for GET and PATCH |
