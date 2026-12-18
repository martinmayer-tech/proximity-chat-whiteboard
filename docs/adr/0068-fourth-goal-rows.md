---
title: "ADR 0068: Fourth goal rows"
summary: "The human approved a fourth goal for relay security and deeper load. The agent adds three roadmap rows and sets the north star active."
status: "accepted"
component: "-"
version: "0.55.0"
---
# ADR-0068 - Fourth goal rows

**Feature:** none (roadmap upkeep)
**Decided by:** agent
**Date:** 2026-12-18T02:16:36Z

## Context

The third goal shipped. The page still carries a static TURN password (backlog 0000070). The load check ran 20 light clients for a few seconds only. The human approved the agent's proposal to close those gaps.

## Decision

- Row 56 runs backlog 0000070: `sync-server` issues short-lived TURN credentials with the coturn `use-auth-secret` mode.
- Row 57 runs a soak test with 50 to 100 clients for several minutes, and tracks memory and the store.
- Row 58 runs 6 to 8 real Chromium pages in voice at once.
- A deployable test host stays out, since it needs a host and domain from the human.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A public test host first | Real people sooner | Needs a host, domain, and TLS from the human | The human didn't supply them |
| Keep the static TURN password | No server change | Anyone who loads the page can use the relay | A public host can't run it |

## Consequences

**Positive:**
- The relay suits a public host, and load tests cover time and real browsers.

**Negative:**
- CI runs longer.

**Risks:**
- A long soak test may need its own CI job to keep the main jobs short.
