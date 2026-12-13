---
title: "Verification Report - 0000059-outage-answers"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000059-outage-answers

## What ran

- Vitest for `sync-server` with a key endpoint that answers 500, and with a failing token store.
- Vitest for `canvas-web`, including the banner and sign-out rules.
- The pass 3 key outage probe `p7-jwks-down.ts` against the new build.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 outage answer | Unit run | verified | `test-req-001-key-outage.test.ts:19` passes. The WebSocket refuses with `auth-unavailable`, and the token route answers 503 |
| REQ-001 | AC-2 bad token | Unit run | verified | `test-req-001-key-outage.test.ts:33` passes. An expired token gets `unauthorised` and 401 |
| REQ-002 | AC-1 routes 503 | Unit run | verified | `test-req-002-store-outage.test.ts:13` passes, and failed on the code before the change |
| REQ-002 | AC-2 WebSocket reason | Unit run | verified | `test-req-002-store-outage.test.ts:25` passes, and failed on the code before the change |
| REQ-003 | AC-1 banner | Unit run | verified | `test-req-003-outage-sentence.test.ts:6` passes |
| REQ-003 | AC-2 sign-in stays | Unit run | verified | `test-req-003-outage-sentence.test.ts:14` passes |
