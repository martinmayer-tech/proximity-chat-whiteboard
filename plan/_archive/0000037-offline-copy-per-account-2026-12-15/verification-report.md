---
title: "Verification Report - 0000037-offline-copy-per-account"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000037-offline-copy-per-account

## What ran

- Vitest for `canvas-web` with a fake IndexedDB factory.
- The full end-to-end suite with sign-in off.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 two names | Unit run | verified | `test-req-001-copy-name.test.ts:5` passes |
| REQ-001 | AC-2 encoded subject | Unit run | verified | `test-req-001-copy-name.test.ts:15` passes |
| REQ-002 | AC-1 own and old copies | Unit run | verified | `test-req-002-sign-out-clear.test.ts:20` passes |
| REQ-002 | AC-2 no list | Unit run | verified | `test-req-002-sign-out-clear.test.ts:26` passes |
