# Build report - 0000086-web-and-container-hardening

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 73 | 0 |
| P1 Plan | 0 | primary | 0 | 46 | 0 |
| P2 Implement | 1 | primary | 5 | 305 | 0 |
| P3 Validate and Accept | 1 | primary | 4 | 295 | 0 |
| P4 Ship | 0 | primary | 0 | 41 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track. U1 to U3 ran inline in order, because U1 and U2 both edit `app-ci.yml`.
- A subagent mapped the images and CI in P0 while the previous PR waited on CI.
- In P3, one subagent reviewed the diff while the baseline ran.

## Self-corrections

Self-corrections: 2.

- Docker Hub rate-limited the digest reads. Avoidable: read official images from the ECR public mirror first.
- The review found a stale Dockerfile comment. Avoidable: search for comments that describe a changed default.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: check which registries the proxy allows before a row pins digests.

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
