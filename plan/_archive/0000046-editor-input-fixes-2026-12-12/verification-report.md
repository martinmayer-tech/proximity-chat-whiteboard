---
title: "Verification Report - 0000046-editor-input-fixes"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000046-editor-input-fixes

## What ran

- Vitest for `canvas-web`, and Playwright against the dev server page.
- The pass 2 probes for the refusal, the input method, and focus, rerun against the fix.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 sign-in refusal | Unit run | verified | `test-req-001-refusal-sign-out.test.ts:6` passes |
| REQ-001 | AC-2 other refusals | Unit run and probe | verified | `test-req-001-refusal-sign-out.test.ts:10` passes. The probe got `origin-not-allowed` and no sign-out call |
| REQ-002 | AC-1 composing Enter | Browser run and probe | verified | `test-req-002-composing-keys.spec.ts:26` passes. The probe's editor stayed open |
| REQ-002 | AC-2 composing Escape | Browser run | verified | `test-req-002-composing-keys.spec.ts:33` passes |
| REQ-003 | AC-1 Delete after Enter | Browser run and probe | verified | `test-req-003-delete-after-edit.spec.ts:34` passes. The probe found focus on the canvas, and Delete removed the note |
| REQ-003 | AC-2 Backspace after Escape | Browser run | verified | `test-req-003-delete-after-edit.spec.ts:44` passes |
