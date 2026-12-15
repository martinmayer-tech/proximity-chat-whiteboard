---
title: "Verification Report - 0000038-editor-text-on-board-switch"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000038-editor-text-on-board-switch

## What ran

- Vitest for `canvas-web` with a stand-in offline copy.
- Playwright with two Chromium pages on one board.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 switch keeps text | End-to-end run | verified | `test-req-001-switch-keeps-text.spec.ts:24` passes. It passed before the fix too, because Chromium fires blur when it removes a focused element |
| REQ-001 | AC-2 flush order | Unit run | verified | `test-req-001-flush-before-destroy.test.ts:11` passes. Before the fix, `beforeDestroy` didn't exist |
