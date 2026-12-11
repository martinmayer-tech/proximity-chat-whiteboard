---
title: "ADR 0008: Cursor presence on Yjs awareness, stamped by sync-server"
summary: "Cursors travel as Yjs awareness. sync-server sets the user on each state and drops bad states."
status: "accepted"
component: "sync-server"
version: "0.4.0"
---
# ADR-0008 - Cursor presence on Yjs awareness, stamped by sync-server

**Feature:** 0000004-live-named-cursors
**Decided by:** agent
**Date:** 2026-12-11T03:06:20Z

## Context

People need to see each other's cursors with names. Awareness already travels on the Hocuspocus connection, as the north-star notes say. Any client can write any awareness field, so a client could claim another person's name.

## Decision

- Cursors travel as Yjs awareness states on the board's Hocuspocus connection. Nothing stores them.
- `board-model` owns the presence schema: `user` with id, name, and colour, and `cursor` in world units or `null`.
- `sync-server` checks each inbound update in `beforeHandleAwareness`. It binds one awareness client id per connection and drops states for others.
- It replaces `user` with the connection user and a colour from `colourForUser`. It keeps only `user` and `cursor`.
- It drops any state with a malformed cursor, and any state over 1024 bytes of JSON.
- In auth-disabled mode, each connection gets the user id `anonymous-{clientId}` and the name `Anonymous`.
- `canvas-web` sends at most 20 cursor updates per second.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Trust the name each client sends | No server code | Any client can pose as another person | Breaks US-002 |
| Stateless messages with a server presence list | Full server control | Duplicates the awareness protocol and its timeouts | Awareness already does the job |
| A Yjs map in the board document | One data path | Stores short-lived positions on disk and in history | Presence is not board content |
| Colours chosen by each client | No shared rule | Two people can pick the same colour | A stable rule in board-model is fair |

## Affected Components

| Component | Impact |
|-----------|--------|
| board-model | Defines the presence schema, its checks, and the colour rule |
| sync-server | Stamps and filters awareness states |
| canvas-web | Sends the local cursor and draws remote cursors |

## Consequences

**Positive:**
- Names on cursors match the signed-in users.
- Later audio features read positions from the same states.

**Negative:**
- Each new presence field needs a schema change in board-model, because sync-server drops unknown fields.
- A client can still send many small valid updates. No per-connection rate cap exists.

**Risks:**
- A Hocuspocus upgrade can change the hook. Integration tests cover the stamping.
