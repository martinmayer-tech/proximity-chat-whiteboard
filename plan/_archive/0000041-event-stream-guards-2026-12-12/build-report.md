# Build report - 0000041-event-stream-guards

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 53 | 0 |
| P1 Plan | 0 | primary | 0 | 55 | 0 |
| P2 Implement | 0 | primary | 3 | 189 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 117 | 0 |
| P4 Ship | 0 | primary | 0 | 14 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. Three units edited one file in turn.
- The validation clean clone ran in the background.

## Self-corrections

Self-corrections: 4.

- The design held its confirmation line before `confirm` ran, so the agent added the log line by hand. Avoidable: let `confirm` write the line.
- A discovery line used a passive phrase. Avoidable with a prose check before the commit.
- A `git add` with a shell variable hit the blocking hook. Avoidable: write literal paths.
- `api-index.md` and `architecture-overview.md` passed their word limits. Two trims fixed them. Avoidable by counting words first.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: leave the confirmation line to `build-log-phase.mjs confirm`.
- P1: none.
- P2: none.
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
| content | inline | 4 | 0 |
