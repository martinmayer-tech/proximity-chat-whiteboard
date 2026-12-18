---
title: "Verification Report - 0000070-short-lived-turn-credentials"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000070-short-lived-turn-credentials

## What ran

- Vitest for `sync-server` against a live server and a stand-in key set.
- Vitest for `canvas-web` with a stand-in peer connection and fetch.
- The relay suite against local coturn 4.6 in `use-auth-secret` mode.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 credential | Unit and server run | verified | `test-req-001-turn-credentials.test.ts:21` and `:29` pass. Before the change the module didn't exist |
| REQ-001 | AC-2 refusals | Server run | verified | `test-req-001-turn-credentials.test.ts:47` and `:68` pass: 503, 401, 403, 405, and setting errors |
| REQ-002 | AC-1 fetched servers | Unit run | verified | `test-req-002-turn-fetch.test.ts:33` and `:43` pass |
| REQ-002 | AC-2 fallback | Unit run | verified | `test-req-002-turn-fetch.test.ts:37` and `:53` pass, the 5-second timeout included |
| REQ-003 | AC-1 relay call | Relay run | verified | `test-req-002-relay-call.spec.ts:21` passes with no static credential. coturn with another secret made it fail |
