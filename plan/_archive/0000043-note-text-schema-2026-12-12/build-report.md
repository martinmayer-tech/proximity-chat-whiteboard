# Build report - 0000043-note-text-schema

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 36 | 0 |
| P1 Plan | 0 | primary | 0 | 48 | 0 |
| P2 Implement | 0 | primary | 1 | 100 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 112 | 0 |
| P4 Ship | 0 | primary | 0 | 25 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. Three units touched `notes.ts` in turn.
- The validation clean clone ran in the background while the reports took shape.

## Self-corrections

Self-corrections: 4.

- The REQ-003 escapes first held doubled backslashes. A `sed` pass fixed them before the commit.
- `wellFormed` first left `notes.ts` as an export. It became private, so the public API stays the same.
- `architecture-overview.md` passed its word limit. Avoidable by counting words first.
- One P4 command chained the PR request with other steps, and a hook blocked it. Each step then ran on its own.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: compare each roadmap row's verb with what a client can control before writing the design.
- P1: none.
- P2: none.
- P3: none.
- P4: run the PR request as a command on its own.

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
