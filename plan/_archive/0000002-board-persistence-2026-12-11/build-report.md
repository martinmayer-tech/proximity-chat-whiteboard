# Build report - 0000002-board-persistence

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 175 | 0 |
| P1 Plan | 0 | primary | 1 | 101 | 3 |
| P2 Implement | 0 | primary | 6 | 391 | 0 |
| P3 Validate and Accept | 0 | primary | 2 | 147 | 0 |
| P4 Ship | 0 | primary | 0 | 18 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

---
title: "Build Report - 0000002-board-persistence"
summary: "The agent's assessment of the run, sourced from the build log."
---
# Build report - 0000002-board-persistence

## Parallelism

- P2 ran each unit inline in the agent's own context. The build log records no parallel batch.
- P0, P1, and P4 ran in sequence. Each phase writes one artifact chain.
- P3 ran one docs edit agent, while the agent wrote the verification and security reports.
- U2 and U3 could share batch 2 by the plan. They ran in sequence because both units were short.

## Self-corrections

Self-corrections: 0.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P1: write the CI-only criteria as a named P4 check, so P3 does not mark them not-verifiable.
- P2: start the local PostgreSQL cluster in P1, so the first RED run has its database.
- P3: none.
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
| code | inline | 2 | 0 |
| config | inline | 1 | 0 |
| content | inline | 1 | 0 |
