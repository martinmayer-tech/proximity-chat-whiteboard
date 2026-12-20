# Build report - 0000090-mutation-testing

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 69 | 0 |
| P1 Plan | 0 | primary | 0 | 24 | 0 |
| P2 Implement | 4 | primary | 58 | 3524 | 1 |
| P3 Validate and Accept | 0 | primary | 5 | 318 | 0 |
| P4 Ship | 0 | primary | 4 | 260 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000090-mutation-testing

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 69 | 0 |
| P1 Plan | 0 | primary | 0 | 24 | 0 |
| P2 Implement | 4 | primary | 59 | 3524 | 1 |
| P3 Validate and Accept | 0 | primary | 5 | 318 | 0 |
| P4 Ship | 0 | primary | 4 | 260 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track. U1 and U3 ran inline.
- U2 ran as 4 parallel subagents, one per `board-model` source file, each with its own Stryker temp folder.
- The `agent-mcp`, `canvas-web`, and `sync-server` mutation runs ran in the background beside U2.

## Self-corrections

Self-corrections: 5.

- Stryker found no Vitest runner plugin from the root install. Avoidable: install Stryker in each package from the start.
- The sandbox copy broke tests that read outside their package. Avoidable: a dry run per package before the full runs.
- One requirement title used passive voice. Avoidable: a prose check before commit.
- `docs/decisions-index.md` went 3 words over its limit. Avoidable: count words before the edit.
- Stryker brought 6 moderate advisories. Avoidable: run `pnpm audit` after each dependency change.

## Stops and rework

- Stops: none.
- Rework: U1 moved `sync-server` to a nightly workflow after its first run took 47 minutes.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: time one mutation run per package in P0, so the CI design fits the run time.
- P1: none.
- P2: give each concurrent Stryker run its own temp folder.
- P3: run `pnpm audit` as a P2 step for any dependency change.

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
| unclassified | unclassified | 1 | 0 |
