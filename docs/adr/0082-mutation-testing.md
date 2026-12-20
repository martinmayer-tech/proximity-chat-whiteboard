---
title: "ADR 0082: Mutation testing"
summary: "Stryker mutates each package's source and runs its Vitest suite. CI fails below a score floor at the measured figure."
status: "accepted"
component: "-"
version: "0.65.0"
---
# ADR-0082 - Mutation testing

**Feature:** 0000090-mutation-testing
**Decided by:** agent
**Date:** 2026-12-20T19:39:09Z

## Context

The human asked for mutation testing, to show that unit tests catch faults. Coverage from ADR-0081 shows which lines run, but a test can run a line and assert nothing about it.

## Decision

- Stryker 10.2.0 with the Vitest runner mutates each package's `src/`. Per-test coverage runs only the tests that reach each mutant.
- Entry points and files that only e2e tests reach stay out of the mutate list.
- Each package's `thresholds.break` sits at its measured score, rounded down. Later rows raise it.
- A `mutation` CI job runs one leg per package on each pull request, with a 30-minute limit.
- `sync-server` takes about an hour, so `mutation-nightly.yml` runs it each night and after each merge, with a 90-minute limit.
- Packages whose tests read files outside the package run Stryker in place, because its sandbox copy breaks those paths.
- This run adds tests for `board-model` survivors, because every other package imports it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A nightly job only | No pull request cost | A drop lands before anyone sees it | Pull request runs stop the drop |
| `sync-server` on each pull request | Stops a drop before merge | About an hour per run | Nightly runs catch it within a day |
| Mutate changed files only | Fast | Needs a base cache, and misses test deletions | A full run fits the time limit |
| One fixed floor such as 80% | One number | Fails or hides weak packages today | Floors per package can only rise |

## Consequences

**Positive:**
- A test that runs code but asserts nothing now fails CI.

**Negative:**
- Each pull request spends more CI minutes.

**Risks:**
- Equivalent mutants keep scores below 100%. The docs list each known one.

## Revision

On 2026-12-20, the first CI run failed a speed check under Stryker instrumentation. Six pure speed checks now skip when Stryker sets `STRYKER_MUTATOR_WORKER`. The normal test run still runs them.
