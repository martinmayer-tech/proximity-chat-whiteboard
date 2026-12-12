---
title: "Verification Report - 0000036-voice-link-recovery"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000036-voice-link-recovery

## What ran

- Vitest for `canvas-web`: `VoiceMesh` with fake peer connections, awareness, microphones, and timers.
- Playwright voice suites in real Chromium: 12 tests, all passed.
- A probe that sends paced bursts into the `sync-server` rate cap.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 leave during the wait | Unit run | verified | `test-req-001-cancelled-join.test.ts:17` passes |
| REQ-001 | AC-2 second join | Unit run | verified | `test-req-001-cancelled-join.test.ts:29` passes |
| REQ-002 | AC-1 offerer rebuild | Unit run | verified | `test-req-002-link-rebuild.test.ts:30` passes |
| REQ-002 | AC-2 fresh offer | Unit run | verified | `test-req-002-link-rebuild.test.ts:42` passes |
| REQ-002 | AC-3 rejected offer step | Unit run | verified | `test-req-002-link-rebuild.test.ts:56` passes with no unhandled rejection |
| REQ-003 | AC-1 burst under the cap | Unit run and probe | verified | `test-req-003-signal-pacing.test.ts:19` passes. The probe passed 96 of 96 through the real cap |
| REQ-003 | AC-2 order | Unit run | verified | `test-req-003-signal-pacing.test.ts:30` passes |
| REQ-003 | AC-3 leave clears | Unit run | verified | `test-req-003-signal-pacing.test.ts:39` passes |
| REQ-004 | AC-1 presence returns | Unit run | verified | `test-req-004-cache-return.test.ts:26` passes |
| REQ-004 | AC-2 voice returns | Unit run | verified | `test-req-004-cache-return.test.ts:38` passes |
| REQ-004 | AC-3 normal show | Unit run | verified | `test-req-004-cache-return.test.ts:52` passes |
