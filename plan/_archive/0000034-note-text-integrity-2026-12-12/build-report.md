# Build report - 0000034-note-text-integrity

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 72 | 0 |
| P1 Plan | 0 | primary | 0 | 42 | 0 |
| P2 Implement | 0 | primary | 4 | 262 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 117 | 0 |
| P4 Ship | 0 | primary | 0 | 17 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000034-note-text-integrity

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 72 | 0 |
| P1 Plan | 0 | primary | 0 | 42 | 0 |
| P2 Implement | 0 | primary | 4 | 262 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 117 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.
- One subagent ran the `canvas-web` bug hunt before this run opened. ADR-0025 records its findings.

## Parallelism

- The run took the light track inline. Each unit built on the one before.
- The validation clean clone ran in the background.

## Self-corrections

Self-corrections: 4.

- The first REQ-001 test imported a name that `index.ts` doesn't export. It now imports from `notes.ts`.
- One requirement named an emoji pair that shares no surrogate. A code-unit check found it, and the text now names 🈀 and 😀.
- The architecture overview passed its word limit twice. Two edits cut it.
- A repeated P2 close wrote two duplicate log lines in an unpushed commit. The agent dropped that commit.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: check example characters with a code-unit dump before writing them.
- P2: run each phase script on its own, so its output is visible.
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
