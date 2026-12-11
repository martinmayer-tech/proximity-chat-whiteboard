---
title: "Requirement: REQ-002 - Stamped presence"
summary: "sync-server sets the user on each awareness state and drops bad states."
status: "active"
version: "0.4.0"
---
# Requirement: REQ-002 - Stamped presence

**Feature:** 0000004-live-named-cursors
**Source:** US-002
**Priority:** must-have

## User Story

As a person, I want sync-server to set each cursor's name from the signed-in user, so that nobody can pose as me.

## Functional Requirements
- `sync-server` adds a `beforeHandleAwareness` hook.
- A connection binds the first awareness client id it sends. The hook drops states for any other client id from that connection.
- The hook drops a state above `PRESENCE_MAX_BYTES` of JSON, or one that `stampPresence` refuses.
- Otherwise it replaces the state with `stampPresence(state, user)`. The user comes from the connection context, with `colourForUser(userId)`.
- In auth-disabled mode, the user id is `anonymous-{clientId}` and the name `Anonymous`.
- A dropped state logs `presence-dropped` at level `warn` with the board name and reason, once per connection and reason. No log line holds a name or a position.
- The `sync-server` docs state that `AUTH_DISABLED=true` wins over `OIDC_ISSUER`, and count 25 tests before this run (backlog 0000017).

## Acceptance Criteria
- [ ] AC-1: Stamped names
  - Given two signed-in clients on `board:alpha`
  - When client A sets its awareness `user` to client B's id and name, and moves its cursor
  - Then client B sees A's state with A's own user id, name, and colour, and the cursor
- [ ] AC-2: Bad states dropped
  - Given two clients on `board:alpha`
  - When client A sends a malformed cursor, then a state above 1024 bytes, then a state for a second client id
  - Then client B sees none of them, and the log holds `presence-dropped` lines with no names
- [ ] AC-3: Relay time
  - Given two clients on `board:alpha`
  - When client A moves its cursor 20 times
  - Then client B sees each move within 100 ms at the 95th percentile

## Non-Functional Requirements
- Relay within 100 ms on localhost at the 95th percentile.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: Yjs awareness updates on the Hocuspocus WebSocket
- [ ] Allowed character pattern: JSON objects with `user` and `cursor`. The server replaces `user`
- [ ] maximum length: 1024 bytes of JSON per state
- [ ] Failure behaviour: drop the state and keep the connection
- [ ] Logging policy: log the board name and reason. Never log names or positions
