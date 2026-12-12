# Build report - 0000023-board-view-unit-tests

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 52 | 0 |
| P1 Plan | 0 | primary | 1 | 67 | 0 |
| P2 Implement | 0 | primary | 2 | 173 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 92 | 0 |
| P4 Ship | 0 | primary | 19 | 1157 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000023-board-view-unit-tests

## Parallelism

- The run took the light track. Every phase ran inline in the agent's own context, with no subagent.
- The baseline suite ran in the background during P0 and P1.

## Self-corrections

Self-corrections: 5.

- Two brief sentences went over 25 words. The prose hook blocked the commit, and one edit fixed each.
- A requirement used a passive phrase. One edit fixed it.
- REQ-001 held 4 criteria, above the limit of 3. The hit test criteria merged into one.
- A REQ-002 test expected a wrong grid point before the first run. The agent corrected the expected value from the formula.

## Stops and rework

- Stops: none.
- Rework: the living docs check found two change words and one long row. Three edits fixed them.
- P2 ran the `canvas-web` unit and end-to-end suites, not the full suite. The P3 clean-clone run covered the full suite.
- `build-log-check.mjs` found RED markers for REQ-001 to REQ-003 at one time, from one Vitest run. With the human's approval, P4 turned the P2 markers into notes and reran RED and GREEN one unit at a time.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: run `prose-check.mjs check` on the brief before the commit.
- P1: count criteria per requirement while writing them.
- P2: run the full suite once before P3. Run and mark RED one unit at a time.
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
