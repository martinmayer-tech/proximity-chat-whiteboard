---
title: "Verification Report - 0000063-zoomed-out-controls"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000063-zoomed-out-controls

## What ran

- Vitest for `canvas-web`, including the 48 pixel rule.
- Playwright for the zoomed-out drag, against the code before the change and after it.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 small box | Unit run | verified | `test-req-001-delete-button-rule.test.ts:7` passes |
| REQ-001 | AC-2 large box | Unit run | verified | `test-req-001-delete-button-rule.test.ts:17` passes |
| REQ-002 | AC-1 zoomed-out drag | Browser run | verified | `test-req-002-zoomed-out-drag.spec.ts:16` passes. Before the change, the element at the note centre was the delete button |
