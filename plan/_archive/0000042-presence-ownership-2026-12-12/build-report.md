# Build report - 0000042-presence-ownership

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 41 | 0 |
| P1 Plan | 0 | primary | 0 | 39 | 0 |
| P2 Implement | 0 | primary | 3 | 234 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 119 | 0 |
| P4 Ship | 0 | primary | 0 | 28 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. Three units touched different files in turn.
- The validation clean clone ran in the background while the pass 2 probes reran.

## Self-corrections

Self-corrections: 3.

- The P2 skills field names `ravintio-orchestrator` in place of `ravintio-implement`. Avoidable: pass the phase skill to `next`.
- `build-log-phase.mjs next 3` closed nothing, because `next` takes the open phase. A `close 2` and `open 3` fixed it.
- The shared docs passed their word and sentence limits three times. Avoidable by running `docs-check.mjs check` before each edit lands.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: none.
- P2: count words in `api-index.md` and `architecture-overview.md` before adding to them.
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
| content | inline | 3 | 0 |
