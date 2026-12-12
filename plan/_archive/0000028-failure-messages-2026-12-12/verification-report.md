---
title: "Verification Report - 0000028-failure-messages"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000028-failure-messages

## What ran

- Vitest for `canvas-web` in Node, in the working tree and in a clean clone.
- A real `sync-server` that allows only `127.0.0.1` origins, and the Vite dev server, driven by Playwright in Chromium.
- Pages with canvas context requests blocked, and a page whose WebGL context the test took away.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 reason texts | Unit run | verified | `test-req-001-notice-rules.test.ts:12` passes. An unknown reason with markup gets the general sentence |
| REQ-001 | AC-2 status | Unit run | verified | `test-req-001-notice-rules.test.ts:26` passes |
| REQ-001 | AC-3 store sources | Unit run | verified | `test-req-001-notice-rules.test.ts:34` and `:49` pass |
| REQ-002 | AC-1 refused origin | Browser run | verified | `test-req-002-refused-banner.spec.ts:12` passes. The banner shows within 2 seconds and stays 3 seconds later |
| REQ-002 | AC-2 accepted origin | Browser run | verified | `test-req-002-refused-banner.spec.ts:30` passes, and every other spec still waits for the banner to hide |
| REQ-003 | AC-1 no context | Browser run | verified | `test-req-003-board-start-message.spec.ts:20` passes with no uncaught page error |
| REQ-003 | AC-2 no WebGL | Browser run | verified | `test-req-003-board-start-message.spec.ts:34` passes. The 2D renderer takes a note |
| REQ-003 | AC-3 context loss and late start | Browser and unit run | verified | `test-req-003-board-start-message.spec.ts:48` passes, and `test-req-001-notice-rules.test.ts:55` checks the late start |
| NFR-001 | Banner within 2 seconds | Browser run | verified | As REQ-002 AC-1 |
| NFR-002 | Messages announce themselves | Browser run | verified | Both messages carry `role="alert"` |

The `board-too-large` path rests on the store test and on the 0000025 test, which saw the provider's close with that reason.
