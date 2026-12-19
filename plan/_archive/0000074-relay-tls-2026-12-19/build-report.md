# Build report - 0000074-relay-tls

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 91 | 0 |
| P1 Plan | 0 | primary | 0 | 13 | 0 |
| P2 Implement | 0 | primary | 10 | 619 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 63 | 0 |
| P4 Ship | 0 | primary | 0 | 11 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. 3 units ran in turn.
- The baseline ran in the background during P0 and P1.

## Self-corrections

Self-corrections: 2.

- The first TLS relay run failed because Chromium dropped the self-signed certificate. The agent added `--ignore-certificate-errors` to the TLS run only.
- A back-to-back relay run met a stale Vite on port 5175. The agent stopped it and ran again.

## Stops and rework

- Stops: none.
- Rework: one cosmetic requirement change in P2, recorded in the build log.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: none.
- P2: the relay suite could free port 5175 at its end, so repeat runs start clean.
- P3: none.
- P4: none.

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
| content | inline | 3 | 0 |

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
| content | inline | 3 | 0 |
