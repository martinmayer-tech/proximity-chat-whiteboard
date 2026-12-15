---
title: "ADR 0048: Voice test limits"
summary: "The zoom level and range link checks take up to three reads and keep their limits."
status: "proposed"
component: "canvas-web"
version: "0.38.0"
---
# ADR-0048 - Voice test limits

**Feature:** 0000065-voice-test-limits
**Decided by:** agent
**Date:** 2026-12-15T03:20:34Z

## Context

Two voice tests failed on PR 40 by small margins and passed on a re-run (backlog 0000065).

## Decision

- `firstWithin` retries a read up to three times and stops at the first within the limit.
- The zoom level check keeps 1 dB, and the range link check keeps 3000 ms.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Raise the limits | One-line edit | Weakens the checks | The code meets the current limits |
| Retry the whole test in CI | No code | Hides every flake, not only timing | Playwright retries already count as flaky |
| Average many reads | Steadier level | Can't apply to a one-off link time | One helper fits both checks |

## Consequences

**Positive:**
- CI fails on real voice faults only.

**Negative:**
- A failing voice test takes up to three times as long.

**Risks:**
- A rare slow link can pass on a retry.
