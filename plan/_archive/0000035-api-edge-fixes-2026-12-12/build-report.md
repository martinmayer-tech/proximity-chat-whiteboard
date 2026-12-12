# Build report - 0000035-api-edge-fixes

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 39 | 0 |
| P1 Plan | 0 | primary | 0 | 45 | 0 |
| P2 Implement | 0 | primary | 4 | 283 | 0 |
| P3 Validate and Accept | 0 | primary | 2 | 140 | 0 |
| P4 Ship | 0 | primary | 1 | 109 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. Each unit touched a different file, but each was small.
- The validation clean clone ran in the background.
- Seven pass 2 hunt subagents started during P4. They run outside this feature.

## Self-corrections

Self-corrections: 3.

- The design used a passive phrase. It now says "holds a value". Avoidable with a prose check before the commit.
- `api-index.md` and `architecture-overview.md` passed their word limits. Two trims fixed them. Avoidable by counting words first.
- A `component-registry.md` sentence passed 25 words. The added clause went. Avoidable.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: none.
- P2: never pipe `git commit` into `head`, so each commit runs to the end.
- P3: none.
- P4: write only the agent's sections in `build-report.md`, since `run-archive.mjs` adds the header. The 0000034 report held the header twice.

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
