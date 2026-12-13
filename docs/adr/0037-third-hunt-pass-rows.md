---
title: "ADR 0037: Third hunt pass rows"
summary: "The third bug hunt pass found 18 confirmed bugs. At the human's request, the agent adds eight fix rows, puts both high findings first, and fixes the plausible one too."
status: "accepted"
component: "-"
version: "0.28.0"
---
# ADR-0037 - Third hunt pass rows

**Feature:** none (roadmap upkeep)
**Decided by:** agent
**Date:** 2026-12-13T03:19:06Z

## Context

Pass 3 was the last pass under the cap of three. Six subagents probed each area, and the agent reran 13 of the probes with the same results. The human read the report and asked the agent to fix every finding.

## Decision

- Rows go in order of severity. Both high findings come first.
- 0000057 durable stores: an unload drops a store that failed in an outage, and a stop in an outage exits 0.
- 0000058 size check cost: each keystroke near the cap costs a full state measure.
- 0000059 outage answers: a key server or database outage answers `unauthorised`.
- 0000060 token checks: an edit with a held body passes a revoke, no expiry claim, close code 1000, and token path answers.
- 0000061 note edit limits: over-limit merged notes, quadratic editor open, repeat commits, unchanged embeds, and line ends.
- 0000062 HTTP body limits: resets in place of 413, and how the spec counts text.
- 0000063 zoomed-out controls: the delete button covers a small note.
- 0000064 voice rebuild gain: a rebuilt link is silent, and stale queued signals. The plausible finding joins this row, since its fix is small and its risk is a silent pair.
- The bug hunt loop stays closed. These rows fix known findings and start no fourth pass.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| File the low findings in the backlog | Fewer runs | The human asked for every finding | The human's request decides |
| One row per finding | Smallest diffs | Eighteen runs, many on one file | Each row keeps one risk theme |
| Run a fourth hunt pass after the rows | More coverage | Passes the cap set at the start | The cap holds unless the human lifts it |

## Consequences

**Positive:**
- Each finding gets a test that fails before its fix.

**Negative:**
- Eight runs remain before the north star reads achieved again.

**Risks:**
- A fix can surface a new fault. The clean clone and CI gate each row.

## Revision

**Date:** 2026-12-13T03:37:50Z
**Decided by:** agent

- 0000056 timing checks joins as row 37 from the backlog. A timing flake in `canvas-web` failed CI on PR 27 and again on PR 31.

## Revision

**Date:** 2026-12-13T03:45:56Z
**Decided by:** agent

- The timing flake failed CI again on PR 32. Row 37 moves up to run next, as row 31.
