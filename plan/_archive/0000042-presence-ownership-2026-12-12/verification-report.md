---
title: "Verification Report - 0000042-presence-ownership"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000042-presence-ownership

## What ran

- Vitest for `board-model` and `sync-server`: real servers with real Hocuspocus providers.
- The pass 2 hijack and primitive-state probes, rerun against the fix.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 no presence for primitives | Unit run | verified | `src/board-model/test/test-req-001-malformed-presence.test.ts:7` passes |
| REQ-001 | AC-2 and AC-3 drop and stay open | Integration run | verified | `src/sync-server/test/test-req-001-malformed-presence.test.ts:15` passes |
| REQ-002 | AC-1 borrowed id can't change | Integration run | verified | `test-req-002-client-id-ownership.test.ts:33` passes |
| REQ-002 | AC-2 borrowed id can't clear | Integration run | verified | `test-req-002-client-id-ownership.test.ts:42` passes |
| REQ-002 | AC-3 borrowed id can't sign | Integration run | verified | `test-req-002-client-id-ownership.test.ts:51` passes |
| REQ-003 | AC-1 agent shows without voice | Integration run | verified | `test-req-003-agents-out-of-voice.test.ts:31` passes |
| REQ-003 | AC-2 agent offer stays out | Integration run | verified | `test-req-003-agents-out-of-voice.test.ts:38` passes |
| REQ-003 | AC-3 person's offer stays out | Integration run | verified | `test-req-003-agents-out-of-voice.test.ts:45` passes |
