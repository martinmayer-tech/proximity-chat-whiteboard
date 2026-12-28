# Build report - 0000096-registration-policy

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 194 | 0 |
| P1 Plan | 0 | primary | 0 | 9 | 0 |
| P2 Implement | 1 | primary | 6 | 369 | 0 |
| P3 Validate and Accept | 0 | primary | 12 | 773 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000096-registration-policy

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 194 | 0 |
| P1 Plan | 0 | primary | 0 | 9 | 0 |
| P2 Implement | 1 | primary | 6 | 369 | 0 |
| P3 Validate and Accept | 0 | primary | 12 | 773 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- One reviewer read the diff while the agent ran the sign-in suite.
- The units ran in sequence, because U3 tests U1 and U2 together.

## Self-corrections

Self-corrections: 4.

- The review found 8 faults in the row's own code and docs. Avoidable in part: a claim about Keycloak needs a probe, not a reading of the policy string.
- A browser check could not fail. Once it could, it found that a second sign-in tab breaks the first one. Avoidable: wait for the page that proves the point.
- A mailbox helper used an array method outside the project's language level. Avoidable: run the type check before the browser.
- The WebKit mute test failed CI twice in one run. It also failed on an unrelated branch on 2026-12-27. It now polls for silence, with the same 10 dB limit, and still fails when mute does nothing. The cause, slow audio buffers, is an inference from the level numbers.
- The agent first edited that test after the archive, with no design in place. It then reopened the run and checked the edit under the design. Avoidable: reopen the run first.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P2: for each absence check, first wait for the page that replaces the element.
- P3: this session has no Docker, so CI alone proves the Compose claims.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 0 | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 1 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| content | inline | 2 | 0 |
| docs | inline | 1 | 0 |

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
