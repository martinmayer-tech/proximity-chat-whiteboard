# Build report - 0000026-production-build-hardening

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 206 | 0 |
| P1 Plan | 0 | primary | 0 | 59 | 0 |
| P2 Implement | 0 | primary | 7 | 470 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 104 | 0 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000026-production-build-hardening

## Parallelism

- The run took the light track. Every phase ran inline in the agent's own context, with no subagent.
- The full e2e suite ran in the background while the agent wrote the docs unit.

## Self-corrections

Self-corrections: 3.

- The design and brief held three prose breaches. One edit fixed them.
- The built page could not sync, because the e2e sync server refused origin 4173. The e2e config now allows it. Avoidable: the discovery pass could have read the origin allowlist.
- The bundle test found a hook name, because Vitest sets `NODE_ENV` to `test`. The test now builds with `NODE_ENV` set to `production`.

## Stops and rework

- Stops: none.
- Rework: none. One deviation narrowed the policy, which drops `data:` and `blob:` from `img-src` and `worker-src`.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: list the origins each server allows when a feature adds a new page server.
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
