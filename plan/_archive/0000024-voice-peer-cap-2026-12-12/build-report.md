# Build report - 0000024-voice-peer-cap

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 86 | 0 |
| P1 Plan | 0 | primary | 0 | 46 | 0 |
| P2 Implement | 0 | primary | 3 | 225 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 86 | 0 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000024-voice-peer-cap

## Parallelism

- The run took the light track. Every phase ran inline in the agent's own context, with no subagent.
- The baseline suite ran in the background during P0.

## Self-corrections

Self-corrections: 3.

- Two design sentences went over 25 words. One edit fixed both.
- A registry row went over 25 words. One edit shortened it.
- The acceptance evidence used a passive phrase. One edit fixed it.

## Stops and rework

- Stops: none.
- Rework: one full end-to-end run in P2 exited 1 right after a single-test run, with no saved output. The rerun passed 23 of 23. The likely cause is ports still held by the previous run, but no output confirms it.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: none.
- P2: save every suite run's output to a file, so a failure keeps its cause.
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
