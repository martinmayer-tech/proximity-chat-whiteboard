---
title: "ADR 0062: Keycloak feature tests row"
summary: "The human asked for real Keycloak tests. The agent adds one roadmap row that covers the signed-in features without a Keycloak test, and sets the north star active."
status: "accepted"
component: "-"
version: "0.51.0"
---
# ADR-0062 - Keycloak feature tests row

**Feature:** none (roadmap upkeep)
**Decided by:** agent
**Date:** 2026-12-15T22:40:47Z

## Context

The north star read achieved. The human asked for real Keycloak tests. The `e2e:auth` suite already runs 3 tests against Keycloak 26.4 in CI. Four signed-in features have no Keycloak test: the token panel, the offline copy per account, the own-tab voice skip, and signed-in voice.

## Decision

- One roadmap row, 0000066-keycloak-feature-tests, adds Keycloak tests for those four features.
- The tests join the `e2e:auth` suite, so the CI `e2e` job runs them.
- The agent runs Keycloak from its release archive where no Docker daemon runs, as ADR-0004 allows host tools.
- The agent sets `status: active` in `plan/north-star.md` to restart the loop.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One row per feature | Smaller diffs | Four runs for test code only | The tests share one setup and one suite |
| Rerun the old suite only | No work | Leaves four features unchecked | The human asked for real Keycloak tests |

## Consequences

**Positive:**
- Each signed-in feature gets a test against a real Keycloak.

**Negative:**
- The CI `e2e` job runs longer.

**Risks:**
- A test may find a fault. The row then fixes it, or files a backlog entry.
