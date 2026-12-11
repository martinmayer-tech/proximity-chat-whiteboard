# Build report - 0000004-live-named-cursors

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 158 | 0 |
| P1 Plan | 0 | primary | 1 | 85 | 0 |
| P2 Implement | 1 | primary | 13 | 797 | 0 |
| P3 Validate and Accept | 1 | primary | 5 | 314 | 0 |
| P4 Ship | 0 | primary | 0 | 20 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

---
title: "Build Report - 0000004-live-named-cursors"
summary: "The agent's assessment of the run, sourced from the build log."
---
# Build report - 0000004-live-named-cursors

## Parallelism

- P2 ran U1 to U3 inline in the agent's own context. U4 living docs ran in one subagent. The build log records no parallel batch.
- P0, P1, and P4 ran in sequence. Each phase writes one artifact chain.
- P3 ran one docs edit subagent after the security report.

## Self-corrections

Self-corrections: 3.

- REQ-001 colours: avoidable. A contrast check on the palette in P1 would have caught the four light colours.
- REQ-003 sign-in users: avoidable. The new e2e test reused an account that another worker signed in with.
- REQ-002 byte count: avoidable. The requirement said bytes, and the first version measured characters.

## Stops and rework

- Stops: none.
- Rework: REQ-001 (U1), four user colours gave white labels a contrast below 4.5.
- Rework: REQ-003 (U3), two workers signed in as one account, and Keycloak refused one sign-in.
- Rework: REQ-002 (U2), the size check counted UTF-16 characters, not bytes.
- The first baseline run had no install step, and a leftover Vite server held port 5174. The agent added the install and stopped that server.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: put `pnpm install --frozen-lockfile` in the product baseline command, so a clean clone installs first.
- P1: add a contrast target for any colour set that carries text.
- P2: give each e2e test that signs in its own Keycloak users.
- P3: none.
- P4: run the PR checks before the archive, so a CI fix still passes the `gate-write` hook.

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
| code | inline | 3 | 0 |
| unclassified | unclassified | 1 | 0 |
