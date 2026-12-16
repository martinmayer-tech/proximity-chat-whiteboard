---
title: "Verification Report - 0000067-turn-relay"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000067-turn-relay

## What ran

- Vitest for `canvas-web` with a stand-in peer connection.
- The relay suite against coturn 4.6 on 127.0.0.1.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 relay policy | Unit run | verified | `test-req-001-relay-policy.test.ts:24` passes. Before the fix `parseIcePolicy` didn't exist |
| REQ-001 | AC-2 other values | Unit run | verified | `test-req-001-relay-policy.test.ts:29` passes |
| REQ-002 | AC-1 and AC-2 relay call | Relay run | verified | `test-req-002-relay-call.spec.ts:21` passes. With no relay running it failed |
