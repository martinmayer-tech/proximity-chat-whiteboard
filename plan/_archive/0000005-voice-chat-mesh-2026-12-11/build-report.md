# Build report - 0000005-voice-chat-mesh

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 115 | 0 |
| P1 Plan | 0 | primary | 1 | 80 | 0 |
| P2 Implement | 1 | primary | 15 | 916 | 0 |
| P3 Validate and Accept | 1 | primary | 9 | 544 | 0 |
| P4 Ship | 0 | primary | 0 | 29 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

---
title: "Build Report - 0000005-voice-chat-mesh"
summary: "The agent's assessment of the run, sourced from the build log."
---
# Build report - 0000005-voice-chat-mesh

## Parallelism

- P2 ran U1 to U3 inline in the agent's own context. U4 living docs ran in one subagent. The build log records no parallel batch.
- P0, P1, and P4 ran in sequence. Each phase writes one artifact chain.
- P3 ran one docs edit subagent after the security report.

## Self-corrections

Self-corrections: 0.

- The U3 end-to-end test changed twice before its first GREEN. A click on the voice bar moved the pointer off the canvas, and byte counts could not show mute. Both changes came within the first TDD cycle, so the log records no rework.

## Stops and rework

- Stops: none.
- Rework: none.
- Keycloak reached its background time limit during P2. The agent restarted it before the full suite.
- The first verification start left out the allowed origin, and the server refused the pages. The agent restarted it with the origin set.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: state how a test observes mute, since a muted WebRTC track still sends frames.
- P2: move the pointer back onto the canvas after each UI click in cursor tests.
- P3: start verification servers from one script that sets the allowed origin.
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
| code | inline | 3 | 0 |
| unclassified | unclassified | 1 | 0 |
