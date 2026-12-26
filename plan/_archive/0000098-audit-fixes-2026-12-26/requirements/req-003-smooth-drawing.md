---
title: "Requirement: REQ-003 - Smooth drawing"
summary: "A position-only change moves the note container."
status: "active"
version: "0.74.0"
---
# Requirement: REQ-003 - Smooth drawing

**Feature:** 0000098-audit-fixes
**Source:** US-003, AC-007, AC-008
**Priority:** must-have

## User Story

As a person on a board, I want drags and pans to stay smooth. Then a full board stays usable.

## Functional Requirements
- A position-only change moves the note container.
- The grid draws at most once a frame.

## Acceptance Criteria
- [ ] AC-1: Note drag
  - Given a drawn note
  - When only its position changes
  - Then its container moves and its text does not redraw
- [ ] AC-2: Pan
  - Given many camera changes in one frame
  - When the frame draws
  - Then the grid draws once

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: tokens, peer documents, and settings
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: refuse with a fixed reason
- [ ] Logging policy: never a token or secret
