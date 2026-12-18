# Build report - 0000073-browser-voice-load

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 42 | 0 |
| P1 Plan | 0 | primary | 0 | 31 | 0 |
| P2 Implement | 0 | primary | 17 | 1029 | 0 |
| P3 Validate and Accept | 0 | primary | 4 | 266 | 0 |
| P4 Ship | 0 | primary | 0 | 7 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000073-browser-voice-load

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 42 | 0 |
| P1 Plan | 0 | primary | 0 | 31 | 0 |
| P2 Implement | 0 | primary | 17 | 1029 | 0 |
| P3 Validate and Accept | 0 | primary | 4 | 266 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. 2 units ran in turn.
- The baseline ran in the background during P0 and P1. Its servers shared ports with the first spec run, which failed for that reason.

## Self-corrections

Self-corrections: 2.

- The first spec run shared ports 1234 and 5173 with the background baseline. The agent waited for the baseline, then ran the spec alone.
- A 2-worker repeat failed to show a canvas. The agent moved the spec to its own Playwright project.

## Stops and rework

- Stops: none.
- Rework: one additive design change in P2, recorded in the build log.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: a background baseline that runs end-to-end tests could use other ports, so P2 can run specs at the same time.
- P1: none.
- P2: none.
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
| content | inline | 2 | 0 |
