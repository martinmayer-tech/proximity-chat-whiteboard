# Build report - 0000055-size-cap-estimate

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 50 | 0 |
| P1 Plan | 0 | primary | 0 | 33 | 0 |
| P2 Implement | 0 | primary | 2 | 132 | 0 |
| P3 Validate and Accept | 0 | primary | 2 | 134 | 0 |
| P4 Ship | 0 | primary | 0 | 5 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. Two units touched different files in turn.
- The validation clean clone ran in the background.

## Self-corrections

Self-corrections: 3.

- REQ-001 AC-2 first expected close code 4413. The existing refusal test showed code 1000 with the reason. Avoidable: read the neighbouring test first.
- A design sentence passed 25 words. Avoidable with a prose check before the commit.
- `api-index.md` passed its word limit twice. Two trims fixed it, and one commit waited on the docs hook. Avoidable by counting words first.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: read the existing tests for the same behaviour before writing the criteria.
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
| content | inline | 2 | 0 |
