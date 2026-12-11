# Build report - 0000003-oidc-sign-in

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 23 | 1403 | 0 |
| P1 Plan | 0 | primary | 1 | 93 | 0 |
| P2 Implement | 0 | primary | 8 | 519 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 90 | 0 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

---
title: "Build Report - 0000003-oidc-sign-in"
summary: "The agent's assessment of the run, sourced from the build log."
---
# Build report - 0000003-oidc-sign-in

## Parallelism

- P2 ran each unit inline in the agent's own context. The build log records no parallel batch.
- P0, P1, and P4 ran in sequence. Each phase writes one artifact chain.
- P3 ran one docs edit agent while the agent wrote the security report.

## Self-corrections

Self-corrections: 0.

## Stops and rework

- Stops: none.
- Rework: none.
- A session worker restart stopped the local PostgreSQL cluster during P0. The agent restarted it from its data folder, with no data loss.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: start the local services that the run needs, such as PostgreSQL and Keycloak, in one setup step after a restart.
- P1: list `.gitignore` in Component Paths whenever a run adds a test report folder.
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
| code | inline | 2 | 0 |
| config | inline | 1 | 0 |
| content | inline | 1 | 0 |
