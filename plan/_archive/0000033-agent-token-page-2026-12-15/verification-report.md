---
title: "Verification Report - 0000033-agent-token-page"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000033-agent-token-page

## What ran

- Vitest for `sync-server` against PostgreSQL.
- Vitest for `canvas-web` with a stand-in fetch.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 preflight passes | Server run | verified | `test-req-001-token-cors.test.ts:14` passes. Before the fix OPTIONS answered 405 |
| REQ-001 | AC-2 other origins refused | Server run | verified | `test-req-001-token-cors.test.ts:36` passes |
| REQ-002 | AC-1 client calls | Unit run | verified | `test-req-002-token-client.test.ts:20` passes. Before the fix the client didn't exist |
| REQ-002 | AC-2 policy and base | Unit run | verified | `test-req-002-token-client.test.ts:44` passes |
