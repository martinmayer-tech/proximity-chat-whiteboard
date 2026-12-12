# Build report - 0000028-failure-messages

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 194 | 0 |
| P1 Plan | 0 | primary | 0 | 42 | 0 |
| P2 Implement | 0 | primary | 5 | 313 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 103 | 0 |
| P4 Ship | 0 | primary | 0 | 10 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000028-failure-messages

## Parallelism

- The run took the light track. Every phase ran inline in the agent's own context, with no subagent.
- The baseline suite ran in the background during P0, beside two probes of the page.

## Self-corrections

Self-corrections: 2.

- The brief held one long sentence. One edit fixed it.
- The context loss test asked a lost context for its extension, which returns none. The test now keeps the first extension object.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: start probe servers on their own ports, so they can't meet a baseline run on the shared ports.
- P1: none.
- P2: none.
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
