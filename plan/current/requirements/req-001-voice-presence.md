---
title: "Requirement: REQ-001 - Voice presence"
summary: "board-model adds the voice presence field and the signal schema."
status: "active"
version: "0.5.0"
---
# Requirement: REQ-001 - Voice presence

**Feature:** 0000005-voice-chat-mesh
**Source:** US-001
**Priority:** must-have

## User Story

As a person, I want to see who is in voice and who has muted, so that I know who can hear me.

## Functional Requirements
- `Presence` gains `voice: { muted: boolean } | null`.
- `stampPresence` keeps a valid `voice` and sets a missing one to `null`. It returns `undefined` for a malformed `voice`.
- `readPresence` returns `voice`, with `null` for a missing one.
- `parseSignal(text)` reads an outbound signal `{ t: "signal", to, data }`. `to` is a non-negative integer. `data` is `{ description: { type, sdp } }` with type `offer` or `answer`, or `{ candidate }` with a candidate object or `null`.
- `SIGNAL_MAX_BYTES` is 16384. `parseSignal` refuses longer text.

## Acceptance Criteria
- [ ] AC-1: Voice field
  - Given states with `voice: { muted: true }`, no `voice`, and `voice: "on"`
  - When `stampPresence` runs on each
  - Then it keeps the first, sets the second to `null`, and refuses the third
- [ ] AC-2: Signal shape
  - Given an offer, an answer, a candidate, a `null` candidate, a bad type, a negative `to`, and bad JSON
  - When `parseSignal` reads each
  - Then it accepts the first four and refuses the rest
- [ ] AC-3: Signal size
  - Given a signal of 16385 bytes in UTF-8
  - When `parseSignal` reads it
  - Then it refuses it

## Non-Functional Requirements
- None beyond the feature NFRs.

## Dependencies
- None.

## Input Validation

- [ ] Input source: awareness states and stateless message text from any client
- [ ] Allowed character pattern: JSON. SDP text passes through as a string of at most 16 KB in total
- [ ] maximum length: 16384 bytes per signal, 1024 bytes per presence state
- [ ] Failure behaviour: `undefined` from `parseSignal` and `stampPresence`
- [ ] Logging policy: `board-model` logs nothing
