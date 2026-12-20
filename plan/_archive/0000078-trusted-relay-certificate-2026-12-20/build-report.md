# Build report - 0000078-trusted-relay-certificate

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 87 | 0 |
| P1 Plan | 0 | primary | 0 | 24 | 0 |
| P2 Implement | 0 | primary | 9 | 594 | 0 |
| P3 Validate and Accept | 1 | primary | 4 | 281 | 0 |
| P4 Ship | 0 | primary | 0 | 10 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000078-trusted-relay-certificate

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 87 | 0 |
| P1 Plan | 0 | primary | 0 | 24 | 0 |
| P2 Implement | 0 | primary | 10 | 594 | 0 |
| P3 Validate and Accept | 1 | primary | 5 | 281 | 0 |
| P4 Ship | 0 | primary | 0 | 10 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. 2 units ran in turn.
- The baseline and clean-clone suites ran in the background beside other work.

## Self-corrections

Self-corrections: 1.

- The script's usage default added a stray brace to the output path. Avoidable: a run of the script before the first commit would have shown it.

## Stops and rework

- Stops: none.
- Rework: REQ-001 (U1) the script usage default.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: none.
- P2: a local negative run, with the CA removed, proved the chain check. Keep that pattern for trust changes.
- P3: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-001) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| content | inline | 2 | 0 |
| unclassified | unclassified | 0 | 1 |
