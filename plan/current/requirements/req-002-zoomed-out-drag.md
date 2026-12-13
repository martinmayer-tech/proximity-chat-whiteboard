---
title: "Requirement: REQ-002 - Zoomed-out drag"
summary: "At zoom 0.1, a press at a selected note's centre drags the note, and the note stays."
status: "active"
version: "0.36.0"
---
# Requirement: REQ-002 - Zoomed-out drag

**Feature:** 0000063-zoomed-out-controls
**Source:** US-002
**Priority:** must-have

## User Story

As a person zoomed out, I want a press on a selected note to drag it, so that it never deletes the note.

## Functional Requirements
- At zoom 0.1, the element at a selected note's centre is the canvas, not the delete button.

## Acceptance Criteria
- [ ] AC-1: A drag moves the note
  - Given a selected note at zoom 0.1
  - When a person drags it from its centre
  - Then the note moves and the board still holds it

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: pointer presses on the board
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
