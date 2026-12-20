---
title: "ADR 0087: Unit test gaps"
summary: "Sign-in and sync get unit tests. Both process entry points move their decisions into functions that tests can call."
status: "proposed"
component: "sync-server"
version: "0.70.0"
---
# ADR-0087 - Unit test gaps

**Feature:** 0000087-unit-test-gaps
**Decided by:** agent
**Date:** 2026-12-20T23:46:07Z

## Context

The seventh-goal audit (ADR-0080) found code with no unit test. `canvas-web` `auth.ts` sat at 0% and `sync.ts` at 67%. Both `main.ts` files ran startup at import, so no test could load them.

## Decision

- `canvas-web` gains tests for `auth.ts` and `sync.ts`, with `oidc-client-ts` and the provider faked where needed.
- `sync-server` moves its startup decisions into `startup.ts`. `main.ts` keeps only process wiring and calls them in the same order.
- `agent-mcp` exports `run`, which takes the environment, streams, transport, and exit as arguments.
- Coverage floors rise to the new measured figures (ADR-0081).
- `board-model` `signal.ts` already sits at 100%, and CI already runs the PostgreSQL tests. Those roadmap items need no change.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Spawn each `main.ts` as a child process | No refactor | Slow, and coverage misses child processes | Functions give fast tests with coverage |
| Exclude entry points from coverage | No work | Hides untested startup decisions | Startup holds fail-closed auth |

## Consequences

**Positive:**
- A change to startup or sign-in fails fast in the unit job.

**Negative:**
- Two small files gain a function boundary.

**Risks:**
- A move could change startup order. The compose and e2e jobs start the real processes.
