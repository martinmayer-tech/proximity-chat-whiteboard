---
title: "Verification Report - 0000064-voice-rebuild-gain"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000064-voice-rebuild-gain

## What ran

- Vitest for `canvas-web` with the voice fakes and fake timers.
- The pass 3 browser probe `rebuild-silence.mjs` with two Chromium pages in voice.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 rebuilt gain | Unit run | verified | `test-req-001-rebuild-gain.test.ts:36` passes |
| REQ-001 | AC-2 first gain | Unit run | verified | `test-req-001-rebuild-gain.test.ts:48` passes |
| REQ-002 | AC-1 pacer drop | Unit run | verified | `test-req-002-pacer-drop.test.ts:16` passes |
| REQ-002 | AC-2 closed link | Unit run | verified | `test-req-002-pacer-drop.test.ts:28` passes. Before the fix, 6 stale signals reached the peer |
