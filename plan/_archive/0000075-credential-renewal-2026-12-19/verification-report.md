---
title: "Verification Report - 0000075-credential-renewal"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000075-credential-renewal

## What ran

- Playwright relay suite in Chromium against a local coturn with 60-second credentials and 30-second allocations.
- Vitest with fake timers for the renewal schedule.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 renewal reaches links | Unit run | verified | `test-req-001-credential-renewal.test.ts:31` passes. The live link gets the new servers at 80 seconds of 100 |
| REQ-001 | AC-2 failed renewal | Unit run | verified | `test-req-001-credential-renewal.test.ts:46` passes. The link keeps its servers, and a retry follows 30 seconds later |
| REQ-001 | AC-3 leave | Unit run | verified | `test-req-001-credential-renewal.test.ts:62` passes |
| REQ-002 | AC-1 long relay call | Browser run | verified | `test-req-002-long-relay-call.spec.ts:33` passes. With renewal off, the third page got 1 link of 2 |
