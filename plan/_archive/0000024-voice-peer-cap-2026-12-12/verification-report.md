---
title: "Verification Report - 0000024-voice-peer-cap"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000024-voice-peer-cap

## What ran

- Vitest for `canvas-web` in Node, in the working tree and in a clean clone.
- The Playwright end-to-end suite. The capped mesh test ran four Chromium contexts on one board, each with a fake microphone.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 cap holds | Unit run | verified | `test-req-001-link-cap-rule.test.ts:23` passes. No client in a crowd of 20 gets more than 8 peers |
| REQ-001 | AC-2 both ends agree | Unit run | verified | `test-req-001-link-cap-rule.test.ts:30` passes for caps of 1, 2, and 8 |
| REQ-001 | AC-3 under the cap | Unit run | verified | `test-req-001-link-cap-rule.test.ts:40` passes. The range gap still keeps a linked peer at 2200 units |
| REQ-002 | AC-1 capped crowd | Browser run | verified | `e2e/test-req-002-capped-mesh.spec.ts:39` passes. Each of four pages holds 1 or 2 links with the cap at 2 |
| REQ-002 | AC-2 links at both ends | Browser run | verified | The same test checks that each page's peer lists the page back, and that no page exceeds 2 after 1 s more |
| REQ-002 | AC-3 small group unchanged | Browser run | verified | The range and voice mesh end-to-end tests pass at the default cap |
| NFR-001 | At most 8 links | Unit run | verified | As REQ-001 AC-1 |
| NFR-002 | Under 1 ms for 50 peers | Unit run | verified | `test-req-001-link-cap-rule.test.ts:59` passes |
