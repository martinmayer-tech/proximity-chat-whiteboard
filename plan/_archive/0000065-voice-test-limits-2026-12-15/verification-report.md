---
title: "Verification Report - 0000065-voice-test-limits"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000065-voice-test-limits

## What ran

- Vitest for `canvas-web` with fake reads.
- Playwright for the two voice spec files with no retries.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 slow read | Unit run | verified | `test-req-001-first-within.test.ts:6` passes |
| REQ-001 | AC-2 same limits | Unit run | verified | `test-req-001-first-within.test.ts:21` passes. Both voice tests call `firstWithin` with their earlier limits |
