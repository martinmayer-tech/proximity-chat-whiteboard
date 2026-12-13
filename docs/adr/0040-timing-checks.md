---
title: "ADR 0040: Timing checks"
summary: "Timing tests run one warm-up round and keep the best average of five timed rounds, with their current limits."
status: "proposed"
component: "canvas-web"
version: "0.31.0"
---
# ADR-0040 - Timing checks

**Feature:** 0000056-timing-checks
**Decided by:** agent
**Date:** 2026-12-13T03:46:47Z

## Context

Three `canvas-web` tests timed one cold loop against a fixed limit. Shared CI runners pause at times, and three CI runs failed until a re-run. The code met each limit in every re-run.

## Decision

- `timing.ts` exports `bestAverage(run, calls, rounds, now)`.
- It runs one untimed warm-up round, then returns the lowest average over the timed rounds.
- The three timing tests use 5 rounds and keep their limits.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Raise the limits | One-line change | Hides real slowdowns | The limits come from the design |
| Retry the test on failure | No helper | Doubles the run on a real slowdown and hides flakes | A best round answers the same question once |
| Drop the timing tests | No flakes | Loses the guard on hot paths | The guard still has value |

## Consequences

**Positive:**
- CI fails only when every round passes the limit.

**Negative:**
- Each timing test runs six rounds in place of one.

**Risks:**
- A very noisy runner could slow all five rounds. The limits leave room for that.
