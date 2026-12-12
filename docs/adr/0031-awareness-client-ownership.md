---
title: "ADR 0031: Awareness client ownership"
summary: "Each awareness client id belongs to the first connection that sends it, and agents never join voice."
status: "accepted"
component: "sync-server"
version: "0.23.0"
---
# ADR-0031 - Awareness client ownership

**Feature:** 0000042-presence-ownership
**Decided by:** agent
**Date:** 2026-12-12T10:07:52Z

## Context

ADR-0008 stamps each awareness state with the connection's user. It binds the first client id each connection sends, but never checks other connections. Hocuspocus moves an id to its latest sender. A person could reuse another's id, post as them in that slot, clear them, and send voice signals in their name. Agents also kept a `voice` field.

## Decision

- A client id belongs to the first connection on the board that sends it, until that connection leaves.
- The presence hook drops states and removals for an id that another connection holds, with reason `other-client`.
- The stamp sets `voice` to null for agent connections. The relay's voice check then drops their signals.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Let the latest sender own the id | Matches Hocuspocus | Allows the takeover | It is the bug |
| Close the second connection | Loud signal | A reconnect race could close a real person | Dropping the state is enough |
| Drop agents' awareness entirely | No agent presence | People lose the agent's name on the board | The name helps people see agent edits |

## Consequences

**Positive:**
- A presence slot and its signals stay with one connection.

**Negative:**
- A client that reuses a live id sees its presence ignored until the holder leaves.

**Risks:**
- Hocuspocus may change its ownership rules. REQ-002 tests the outcome a peer sees.
