# Build report - 0000094-voice-listener-visibility

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 37 | 0 |
| P1 Plan | 0 | primary | 0 | 0 | 0 |
| P2 Implement | 0 | primary | 3 | 208 | 0 |
| P3 Validate and Accept | 0 | primary | 1968 | 118114 | 0 |
| P4 Ship | 0 | primary | 1968 | 118094 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000094-voice-listener-visibility

**Run speed:** standard

## Parallelism

- The run took the light track. U1 and U2 touch different packages, and ran inline one after the other.
- A draft PR ran CI while P3 wrote its records.

## Self-corrections

Self-corrections: 4.

- The REPL refused test text with escape sequences, so a helper built the test file. Avoidable: write hidden characters through a helper from the start.
- The local browser run reached another project on port 5173. Avoidable: check the test ports before a local browser run.
- The API index went over its word limit. Avoidable: trim the index line in the same edit.
- The measure test timed out on PR 92 and PR 93, and a lighter neighbour test did not fix it. Avoidable: fix the slow test itself at its first timeout.

## Stops and rework

- Stops: none.
- Rework: none.
- The first session ended in P3 with green CI. A second session brought in PR 94 and closed the run.

## Inherited failures

Inherited failures: `test-req-002-error-log` times out on this Mac, and passes in CI.

## Improvement suggestions

- P2: check that the test ports are free before a local Playwright run.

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
| docs | inline | 1 | 0 |
