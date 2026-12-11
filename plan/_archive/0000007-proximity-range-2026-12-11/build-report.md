# Build report - 0000007-proximity-range

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 155 | 0 |
| P1 Plan | 0 | primary | 1 | 105 | 0 |
| P2 Implement | 1 | primary | 9 | 598 | 0 |
| P3 Validate and Accept | 1 | primary | 4 | 243 | 0 |
| P4 Ship | 0 | primary | 0 | 14 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

---
title: "Build Report - 0000007-proximity-range"
summary: "The agent's assessment of the run, sourced from the build log."
---
# Build report - 0000007-proximity-range

## Parallelism

- P2 ran REQ-001 to REQ-003 inline in the agent's own context. U4 living docs ran in one subagent. The build log records no parallel batch.
- U1 and U2 shared batch 1 in the plan, but ran one after the other. Each took under a minute, so a split gave little gain.
- P0, P1, and P4 ran in sequence. Each phase writes one artifact chain.
- P3 ran one docs edit subagent after the security report.

## Self-corrections

Self-corrections: 0.

- Each requirement passed its test on the first GREEN run.
- The first verification script moved person A by mistake before its last checks. A second run fixed the script. The product needed no change.

## Stops and rework

- Stops: none.
- Rework: none.
- The agent missed the RED marker for U4 living docs. The docs ship check that failed with two breaches after commit 501c79c was that red check. At P4, the agent added the RED line with that commit's time, 2026-12-11T04:58:29Z.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: none.
- P2: log the RED marker for a docs unit before its subagent starts.
- P3: build verification scripts around fixed world positions, never screen points, so a page move can't shift a person.
- P4: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 0 | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 3 | 0 |
| unclassified | unclassified | 1 | 0 |
