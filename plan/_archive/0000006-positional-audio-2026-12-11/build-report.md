# Build report - 0000006-positional-audio

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 8 | 495 | 0 |
| P1 Plan | 0 | primary | 1 | 93 | 0 |
| P2 Implement | 1 | primary | 27 | 1641 | 0 |
| P3 Validate and Accept | 1 | primary | 4 | 259 | 0 |
| P4 Ship | 0 | primary | 0 | 17 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

---
title: "Build Report - 0000006-positional-audio"
summary: "The agent's assessment of the run, sourced from the build log."
---
# Build report - 0000006-positional-audio

## Parallelism

- P2 ran REQ-001 to REQ-003 inline in the agent's own context. U4 living docs ran in one subagent. The build log records no parallel batch.
- P0, P1, and P4 ran in sequence. Each phase writes one artifact chain.
- P3 ran one docs edit subagent after the security report.

## Self-corrections

Self-corrections: 0.

- The REQ-002 browser test needed many attempts before its first GREEN. The causes were narrow-band HRTF level differences, browser audio processing, analyser smoothing, lazy HRTF loading, and stalled moves. All of them came within the first TDD cycle, so the log records no rework. Better audio research in P0 would have avoided most of them.

## Stops and rework

- Stops: none.
- Rework: none.
- One cosmetic requirement change moved REQ-002 AC-1 and NFR-002 to the 2 to 8 kHz band.

## Inherited failures

- `src/canvas-web/e2e/test-req-004-live-notes.spec.ts`: failed at baseline when a full run opened its 17th WebGL page. REQ-003 fixed the cause, and the suite now passes. It needs no backlog entry.

## Improvement suggestions

- P0: for audio features, record how the browser processes a fake microphone before the design fixes a test signal.
- P1: state measurable audio targets per frequency band, since HRTF works mostly above 2 kHz.
- P2: build a small level probe first, and test the signal path before the criteria.
- P3: none.
- P4: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 0 | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 1 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 3 | 0 |
| unclassified | unclassified | 1 | 0 |
