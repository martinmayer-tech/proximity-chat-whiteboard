# Build report - 0000082-coverage-gate

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 126 | 0 |
| P1 Plan | 0 | primary | 0 | 59 | 0 |
| P2 Implement | 4 | primary | 15 | 945 | 1 |
| P3 Validate and Accept | 0 | primary | 1 | 89 | 0 |
| P4 Ship | 0 | primary | 4 | 218 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000082-coverage-gate

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 126 | 0 |
| P1 Plan | 0 | primary | 0 | 59 | 0 |
| P2 Implement | 4 | primary | 15 | 945 | 1 |
| P3 Validate and Accept | 0 | primary | 1 | 89 | 0 |
| P4 Ship | 0 | primary | 4 | 218 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track. U1 and U3 ran inline.
- U2 ran as 4 parallel subagents, one per file set: `sync-server` source, `sync-server` tests, `canvas-web`, and `board-model` with `agent-mcp`.
- The baseline and clean-clone suites ran in the background beside other work.

## Self-corrections

Self-corrections: 4.

- Two sentences in the ADR and design ran over 25 words. Avoidable: a prose check before commit.
- U1 lacked a batch reason in the execution plan. Avoidable: fill every concurrency cell.
- `docs/api-index.md` went 5 words over its limit. Avoidable: count words before the edit.

## Stops and rework

- Stops: none.
- Rework: none in code. The local PostgreSQL cluster had moved to `/var/tmp/pgtest/data` on port 5432.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: a typed lint probe in P0 sized U2 before the design. Keep that pattern for rule changes.
- P1: none.
- P2: split lint fixes by file set so subagents never share a file.
- P3: none.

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
