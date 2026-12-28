---
title: "ADR 0102: Proximity service and SDK"
summary: "The service, its audio, its messages, and its SDK ship as one row, built against one contract by parallel subagents."
status: "accepted"
component: "proximity-server"
version: "0.84.0"
---
# ADR-0102 - Proximity service and SDK

**Feature:** 0000115-proximity-server
**Decided by:** agent
**Date:** 2026-12-28T06:11:25Z

## Context

ADR-0100 set the parts of the service. The human then asked for speed and several subagents. Rows 84 to 89 share one contract, so one row can build them side by side.

## Decision

- Row 84 holds rows 85 to 89. The parts build against one written contract.
- The service has no mode without sign-in. Tests sign their own tokens.
- The token travels in the first frame of the socket, never in its address.
- Each connection is a peer with a random id. That id is also the identity in LiveKit.
- A removal revokes the audio tokens of the peer. LiveKit's webhook is the second guard: the service removes any participant who isn't a live peer with voice on.
- Each Keycloak client has its own audience mapper, because a client scope in the realm file removes the built-in ones.
- `proximity-server` has its own small token check and HTTP helpers. It shares no code with `sync-server`.
- A refused frame gets a `refused` reply. Only a malformed frame closes the socket.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Ship rows 84 to 89 one by one | Smaller pull requests | About 25 minutes of checks for each, and later parts wait | The human asked for speed |
| Share the token check in a package | One copy | `sync-server` adds agent tokens and membership to its check | The shared part is about 40 lines |
| A mode without sign-in, for local work | Less setup | One wrong setting opens every space | A test can sign its own token |

## Consequences

**Positive:** any app with Keycloak gets voice and text from one SDK.

**Negative:** one large pull request. Two review subagents check it before the merge.

**Risks:** the service holds spaces in memory, so it can't run as two instances.
