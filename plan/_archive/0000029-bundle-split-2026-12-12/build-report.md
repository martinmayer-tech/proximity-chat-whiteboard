# Build report - 0000029-bundle-split

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 138 | 0 |
| P1 Plan | 0 | primary | 0 | 48 | 0 |
| P2 Implement | 0 | primary | 2 | 139 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 119 | 0 |
| P4 Ship | 0 | primary | 0 | 17 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000029-bundle-split

## Parallelism

- The run took the light track. Every phase ran inline in the agent's own context, with no subagent.
- The baseline suite ran in the background during P0, beside trial builds into the scratchpad.

## Self-corrections

Self-corrections: 4.

- The brief held one long sentence. One edit fixed it.
- The preload rule failed the type check on a possibly undefined match. One edit fixed it.
- The registry row passed 25 words. One edit shortened it.
- The first clean clone run had no `PW_CHROMIUM_PATH`, so Chromium did not start. The rerun set it and passed.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: none.
- P2: write the browser test before the config change, so its red run needs no config swap.
- P3: pass `PW_CHROMIUM_PATH` in every clean clone command.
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
