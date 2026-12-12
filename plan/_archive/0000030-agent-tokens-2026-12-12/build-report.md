# Build report - 0000030-agent-tokens

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 158 | 0 |
| P1 Plan | 0 | primary | 1 | 73 | 0 |
| P2 Implement | 0 | primary | 6 | 386 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 96 | 0 |
| P4 Ship | 0 | primary | 0 | 20 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000030-agent-tokens

## Parallelism

- The run took the standard track inline, with no subagent. Each unit edited `server.ts` or depended on the one before.
- The baseline and validation clean clones ran in the background.

## Self-corrections

Self-corrections: 6.

- A design line passed 25 words twice. Two edits fixed it.
- A hook refused the migration proposal under `src/` before the design confirmation. The agent wrote it after that.
- The local PostgreSQL lost access to its data folder in the scratchpad. The agent restarted it in the postgres home folder.
- `main.ts` failed to start, because Node type stripping refuses constructor parameter properties. `RouteError` now assigns its fields.
- `allowsBoard` took a grant, not a record. Its parameter now takes any value with `boards`.
- Two index rows pushed `api-index.md` past 300 words. One edit merged them.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: write the backlog entry with `reserve-id.mjs` first, so the brief names the right id.
- P1: none.
- P2: run `main.ts` once after any new class, since tests import modules through Vite and miss type stripping limits.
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
