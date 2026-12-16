---
title: "Verification Report - 0000069-board-load-check"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000069-board-load-check

## What ran

- Vitest for `sync-server` with 20 providers on one memory server.
- Vitest for `canvas-web` with 54 layouts of 20 people.
- The Chromium voice and range suites.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 and AC-2 busy board | Unit run | verified | `test-req-001-board-load.test.ts:69` passes. A mutation that dropped one client's notes made it fail |
| REQ-002 | AC-1 cap | Unit run | verified | `test-req-002-voice-cap-load.test.ts:37` passes |
| REQ-002 | AC-2 mutual links | Unit run | verified | `test-req-002-voice-cap-load.test.ts:43` passes. Before the fix 11 of 20 people at one spot had no link |
