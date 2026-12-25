---
title: "Verification Report - 0000094-voice-listener-visibility"
summary: "Each acceptance criterion checked by running the software or reading the files it governs."
---
# Verification report - 0000094-voice-listener-visibility

## What ran

- Unit tests of `voiceRoster`, the roster markup, and `cutName` through `stampPresence` and `readPresence`.
- A Chromium test with two pages in the App CI `e2e` job of PR 93.
- This host serves another project on ports 5173 and 1234, so the browser test ran in CI only.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 listed | Unit test | verified | Two peers in voice listed, one out of voice and one malformed skipped |
| REQ-001 | AC-2 off board | Unit test of the markup | verified | Reads `Bo (muted, off board)` |
| REQ-001 | AC-3 empty | Unit test | verified | No markup with no entries |
| REQ-001 | browser | Chromium test in CI | verified | The listener page lists the speaker, then `(muted)` |
| REQ-002 | AC-1 bidi | Unit test | verified | An override and a zero-width space drop at the stamp |
| REQ-002 | AC-2 read | Unit test | verified | Control, separator, and lone surrogate characters drop at the read |
