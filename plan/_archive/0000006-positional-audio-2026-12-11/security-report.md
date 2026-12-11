# Security Report - Positional audio

**Feature:** 0000006-positional-audio
**Version:** 0.6.0

## Summary

**Overall Risk Assessment:** medium
**Components Reviewed:** canvas-web, with the e2e helpers
**Review Scope:** the diff against `origin/main`

The feature changes no server code, no schema, and no package. The medium rating comes from S-501, which 0000005 left open.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-501 | medium | availability | canvas-web | Each voice peer still opens one peer connection to every other browser in voice. Each one now also adds a panner node (`src/canvas-web/src/voice.ts:347`) | Roadmap row 0000007 caps the mesh by range. Add a hard peer limit before a non-local deployment | open |
| S-601 | low | injection | canvas-web | A peer could send a crafted cursor that gives a panner a non-finite or huge value | `parseCursor` in `src/board-model/src/presence.ts:52` accepts only finite numbers within the cursor limit. A malformed cursor places no voice | mitigated |
| S-602 | low | data-exposure | canvas-web | The page exposes `window.__voice` with ear levels and panner positions (`src/canvas-web/src/App.tsx:73`) | The hooks return positions the board already shares and a level in decibels. They expose no audio samples. Gate them behind a test build before a non-local deployment | accepted |
| S-603 | informational | test-only | canvas-web | The positional voice spec turns off echo cancellation, noise suppression, and gain control (`src/canvas-web/e2e/test-req-002-positional-voices.spec.ts`) | The init script runs only in that spec. The product keeps the browser defaults, and the verification run used them | mitigated |
| S-604 | informational | availability | canvas-web | The fake voice file goes to a fixed path in the temp folder (`src/canvas-web/e2e/fake-voice.ts`) | Test code only. It writes fixed bytes and reads no input | accepted |

No new endpoint, query, template, file path from user input, or credential appears in the diff. The path-traversal and credential categories have no finding.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| No new package | not applicable | none | none | none |
| Whole workspace (`pnpm audit --prod`) | lock file at this commit | none | none | none |

## Risk Register Cross-Reference

| Risk | Status in code |
|------|----------------|
| R-001 no Web Audio without a media element | Mitigated. `voice.ts:345` keeps the element attached and muted |
| R-002 suspended AudioContext | Mitigated. `makeGraph` runs and resumes the context inside the join click |
| R-003 clicks on fast moves | Mitigated. `voice.ts:116` holds the value and sets a new target only on a change |
| R-004 WebGL context limit | Mitigated. The `boards.ts` fixture closes each test's contexts. Three full e2e runs passed |
| R-005 crafted cursor | Mitigated, S-601 |
| R-006 no HRTF data in headless Chromium | Did not occur. Headless Chromium loaded HRTF after the warm-up panner |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Crafted position | A cursor with a non-finite value | canvas-web | low | medium | `parseCursor` bounds | none |
| Browser overload | Many voice peers on one board | canvas-web | medium | medium | none | Peer limit, row 0000007 |

## Recommendations

1. Add a peer limit or the range cap of row 0000007 before a non-local deployment.
2. Gate the `__voice` test hooks behind a test build before a non-local deployment.

No critical or high finding is open.
