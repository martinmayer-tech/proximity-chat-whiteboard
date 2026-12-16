---
title: "ADR 0064: Third goal rows"
summary: "The human approved a third goal for dependable voice. The agent adds three roadmap rows and sets the north star active."
status: "accepted"
component: "-"
version: "0.52.0"
---
# ADR-0064 - Third goal rows

**Feature:** none (roadmap upkeep)
**Decided by:** agent
**Date:** 2026-12-16T21:14:51Z

## Context

The north star read achieved. Voice had no test across a relay, other browsers, or a crowd. The human approved the agent's proposal to cover those gaps.

## Decision

- Row 53 adds an optional coturn TURN server to Compose, and a test that forces calls through it.
- Row 54 runs the voice and sign-in suites in Firefox and WebKit in CI.
- Row 55 adds a load check with about 20 simulated people on one board.
- coturn is a new service outside the Limits table. It adds to the stack and replaces nothing.
- The agent writes the third goal into `plan/north-star.md` and sets `status: active`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A hosted TURN service | No server to run | Needs an account and a secret | The repo would depend on an outside service |
| A public test host first | Real people sooner | Needs a host and domain from the human | The human didn't choose it |

## Consequences

**Positive:**
- Voice gets tests for relays, browsers, and load.

**Negative:**
- CI runs longer.

**Risks:**
- WebKit on Linux may lack some WebRTC parts. Row 54 records any gap it finds.
