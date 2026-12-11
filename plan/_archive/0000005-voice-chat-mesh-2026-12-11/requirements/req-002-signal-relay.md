---
title: "Requirement: REQ-002 - Signal relay"
summary: "sync-server routes signals between voice peers and caps message rates."
status: "active"
version: "0.5.0"
---
# Requirement: REQ-002 - Signal relay

**Feature:** 0000005-voice-chat-mesh
**Source:** US-002
**Priority:** must-have

## User Story

As a person, I want sync-server to pass voice signals only between voice peers on my board, so that strangers can't reach my browser.

## Functional Requirements
- `sync-server` reads each stateless message in `onStateless` with `parseSignal`.
- It finds the sender's bound awareness client id and the target connection on the same board whose client id equals `to`.
- It sends `{ t: "signal", from, data }` to the target only when both have a non-null `voice` in awareness.
- It drops the message otherwise, and logs `signal-dropped` with the reason `malformed`, `no-target`, or `not-in-voice`.
- It caps each connection at 30 awareness updates and 60 signals per second, in a one-second window. It drops the rest and logs `rate-limited` with the kind.
- Each drop logs once per connection and reason, at level `warn`, with the board name. No log line holds SDP, candidates, or names.

## Acceptance Criteria
- [ ] AC-1: Routed signal
  - Given three clients on `board:alpha`, A and B in voice, C in voice on `board:beta`
  - When A sends a signal to B's client id
  - Then B gets it with `from` set to A's client id, and C gets nothing
- [ ] AC-2: Dropped signals
  - Given A and B on `board:alpha`, with only A in voice
  - When A sends a signal to B, a malformed signal, and a signal to an unknown id
  - Then B gets nothing, and the log holds `signal-dropped` lines for `not-in-voice`, `malformed`, and `no-target`
- [ ] AC-3: Rate caps
  - Given A and B in voice on `board:alpha`
  - When A sends 100 signals and 100 awareness updates within one second
  - Then B gets at most 60 signals and at most 30 awareness updates from A, and the log holds `rate-limited` lines

## Non-Functional Requirements
- Signal relay within 100 ms at the 95th percentile on localhost.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: Hocuspocus stateless messages and awareness updates
- [ ] Allowed character pattern: JSON that `parseSignal` accepts
- [ ] maximum length: 16384 bytes per signal
- [ ] Failure behaviour: drop the message and keep the connection
- [ ] Logging policy: board name and reason only. Never SDP, candidates, or names
