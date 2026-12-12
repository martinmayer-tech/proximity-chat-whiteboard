---
title: "ADR 0029: Event stream limits"
summary: "Each agent token holds at most five event streams, and any inbound frame closes its stream."
status: "proposed"
component: "sync-server"
version: "0.21.0"
---
# ADR-0029 - Event stream limits

**Feature:** 0000041-event-stream-guards
**Decided by:** agent
**Date:** 2026-12-12T09:38:39Z

## Context

ADR-0023 caps the upgrade rate at 20 per second for each token, but not the number of open streams. A probe held 90 streams open on one token, and each note change went out 90 times. The stream takes no messages, yet small frames left it open.

## Decision

- A token holds at most 5 open event streams. The sixth upgrade gets 429 `too-many-streams`.
- The first inbound data frame closes the stream with code 1008 and reason `no-messages`.
- An `error` event on a stream socket logs once at `warn` and never reaches the process.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Cap streams per board | Bounds work per board | One token can still fill every board in its scope | The token is the unit of trust |
| Close the oldest stream at the cap | New streams always open | A flapping agent cuts its own working stream | A clear refusal is easier to reason about |
| Ignore small frames | No change | The contract says the stream takes no messages | The contract wins |

## Consequences

**Positive:**
- One token can't multiply server work past 5 streams.

**Negative:**
- An agent that needs more than 5 streams must use more tokens.

**Risks:**
- A client that sends a keep-alive data frame loses its stream. Control pings still work.
