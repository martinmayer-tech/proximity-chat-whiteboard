# Build report - 0000036-voice-link-recovery

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 57 | 0 |
| P1 Plan | 0 | primary | 1 | 66 | 0 |
| P2 Implement | 0 | primary | 4 | 268 | 0 |
| P3 Validate and Accept | 0 | primary | 2 | 133 | 0 |
| P4 Ship | 0 | primary | 0 | 13 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. Four units touched `voice.ts` in turn.
- The validation clean clone ran in the background while the pacing probe ran.

## Self-corrections

Self-corrections: 4.

- A loop over `git add` paths with a variable hit the forced-add hook. Literal paths fixed it.
- A design sentence passed 25 words twice. Avoidable with a prose check before the commit.
- The REQ-004 AC-2 test expected no voice position. Avoidable: read ADR-0011 before writing the check.
- `architecture-overview.md`, `component-registry.md`, and `api-index.md` passed their limits. Avoidable by counting words first.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: name the voice position rule in each criterion that reads the voice state.
- P2: run `docs-check.mjs check` before each shared doc commit.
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
