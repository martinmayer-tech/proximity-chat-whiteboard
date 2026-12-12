---
title: "Requirement: REQ-004 - Cache return"
summary: "A page back from the back-forward cache restores its presence and rebuilds voice links."
status: "active"
version: "0.24.0"
---
# Requirement: REQ-004 - Cache return

**Feature:** 0000036-voice-link-recovery
**Source:** US-004
**Priority:** must-have

## User Story

As a person who returns to a board page, I want my cursor and voice to show again.

## Functional Requirements
- On a `pageshow` with `persisted`, a null local state becomes `{ cursor: null, voice: null }`.
- A mesh in voice closes its links, publishes its voice state, and syncs.
- A `pageshow` without `persisted` changes nothing.

## Acceptance Criteria
- [ ] AC-1: The presence returns
  - Given a page whose `pagehide` removed its local state
  - When a `pageshow` with `persisted` fires
  - Then the local state is back, and a cursor update publishes again
- [ ] AC-2: Voice returns
  - Given the same page in voice with one link
  - When a `pageshow` with `persisted` fires
  - Then the voice state publishes again, and the page replaces the old connection
- [ ] AC-3: A normal show changes nothing
  - Given a page with its local state in place
  - When a `pageshow` without `persisted` fires
  - Then the local state and links stay as they were

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: stateless signals relayed by `sync-server`, and browser events
- [ ] Allowed character pattern: as `board-model` signal rules define
- [ ] maximum length: as the relay allows
- [ ] Failure behaviour: drop the step and leave the link to rebuild
- [ ] Logging policy: no logging of signal content
