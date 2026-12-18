# Build report - 0000070-short-lived-turn-credentials

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 104 | 0 |
| P1 Plan | 0 | primary | 1 | 97 | 0 |
| P2 Implement | 0 | primary | 6 | 411 | 0 |
| P3 Validate and Accept | 0 | primary | 2 | 155 | 0 |
| P4 Ship | 0 | primary | 0 | 13 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000070-short-lived-turn-credentials

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 104 | 0 |
| P1 Plan | 0 | primary | 1 | 97 | 0 |
| P2 Implement | 0 | primary | 6 | 411 | 0 |
| P3 Validate and Accept | 0 | primary | 2 | 155 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. 4 units ran in turn.
- The baseline and the clean clone ran in the background while the agent wrote plan and report artifacts.

## Self-corrections

Self-corrections: 2.

- The first `VoiceMesh` change set an empty server list as the default. The agent moved the fallback to link time.
- Docs passes trimmed `docs/api-index.md`, `docs/architecture-overview.md`, and `docs/component-registry.md` to their limits.

## Stops and rework

- Stops: none.
- Rework: two baseline reruns for the host Chromium path.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: `run-start.mjs` could print the `PW_CHROMIUM_PATH` that this host needs.
- P1: none.
- P2: none.
- P3: none.
- P4: `ship-draft.mjs` copies the like run's changelog facts, so each needs a rewrite.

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
