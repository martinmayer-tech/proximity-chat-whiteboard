---
title: "ADR 0099: Multi-replica revoke"
summary: "A revoke or a removal sends a PostgreSQL notice, and each server closes the connections it names. A lost listener checks everything when it returns."
status: "proposed"
component: "sync-server"
version: "0.82.0"
---
# ADR-0099 - Multi-replica revoke

**Feature:** 0000088-multi-replica-revoke
**Decided by:** agent
**Date:** 2026-12-28T03:20:48Z

## Context

A revoke or a removal closed connections on one server only. Another server kept them open until the token expired. ADR-0093 left the removal of a member to this row.

## Decision

- The change and its notice commit together, on the channel `board_access`.
- Each server listens on a connection of its own, outside the pool.
- After each connect, the server checks every open connection against the tables, because PostgreSQL keeps no notice for an absent listener.
- The server that handles the call still closes its own connections at once, with or without a listener.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Check each open connection every few seconds | No listener | Steady load for every connection, and a slower close | A notice costs nothing while nothing changes |
| Redis for the messages | Common choice | One more service to run | PostgreSQL already holds the data |
| Send the notice after the commit | No change to the transaction | A crash between the two loses the notice | One transaction can't lose it |

## Consequences

**Positive:** a revoke or removal holds on every server within a second.

**Negative:** each server uses one more database connection. Board edits still don't sync between servers, so one board needs one server.

**Risks:** a pooler in transaction mode drops the listener without an error. The quirks name this.
