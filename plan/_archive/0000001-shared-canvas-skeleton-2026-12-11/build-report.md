# Build report - 0000001-shared-canvas-skeleton

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 142 | 0 |
| P1 Plan | 0 | primary | 2 | 159 | 0 |
| P2 Implement | 12 | primary | 15 | 951 | 3 |
| P3 Validate and Accept | 1 | primary | 5 | 338 | 0 |
| P4 Ship | 0 | primary | 0 | 28 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

---
title: "Build Report - 0000001-shared-canvas-skeleton"
summary: "The agent's assessment of the run, sourced from the build log."
---
# Build report - 0000001-shared-canvas-skeleton

## Parallelism

- P2 ran 3 parallel batches: the U3 and U4 tracks, the U3 and U4 reviews, and three component-doc units.
- P0, P1, and P4 ran in sequence. Each phase writes one artifact chain.
- P3 ran one docs edit agent.
- Agent count: the P2 block records 12. The dispatch list counts 11 agents in P2. P3 adds 1.
- Tiers: the build log `Done:` lines name 5 cheaper-tier units (REQ-001 test-writer and refactor, and three docs units). The Summary row reads 0 cheaper calls, because the summary script counts block fields only.

## Self-corrections

| Correction | Avoidable |
|------------|-----------|
| P3 cycle 1: Origin allowlist, local bind, 1 MiB message cap in `sync-server` | Yes. The REQ-002 plan named no Origin or bind rule. A P1 security pass on the WebSocket would catch it |

## Stops and rework

- Stops: none.
- Rework: REQ-001 (U2 board-model): concurrent text edits concatenated and duplicate ids overwrote notes. The review cycle found both.
- Rework: REQ-002 (U3 sync-server): the first test used a wrong provider option. The track fixed its own test.
- Rework: REQ-002 (U3 sync-server): the JSON error log line was missing. The docs unit found it.
- Rework: REQ-002 (U3 sync-server): the security review fixes above.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: check that `origin/main` exists at pre-flight and name the stop early. This run met it only at P4.
- P1: add WebSocket origin and bind rules to any requirement that opens a network port.
- P2: give review agents the requirement's non-functional lines, so a missing log or limit shows before docs.
- P4: none beyond the missing `main` branch.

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
| code | primary | 3 | 0 |
| config | inline | 2 | 0 |
| content | cheaper | 3 | 0 |
| docs | inline | 1 | 0 |
| test | inline | 1 | 0 |
| unclassified | unclassified | 3 | 0 |
