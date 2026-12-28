---
title: "Requirement: REQ-002 - Whiteboard on the model"
summary: "The whiteboard takes its distance rules from the package and sounds the same."
status: "active"
version: "0.83.0"
---
# Requirement: REQ-002 - Whiteboard on the model

**Feature:** 0000114-proximity-model
**Source:** US-002, AC-003
**Priority:** must-have

## User Story

As a person on a board, I want voice to sound the same as before.

## Functional Requirements
- `canvas-web` keeps its four numbers and passes them to the package.
- No voice test changes.

## Acceptance Criteria
- [ ] AC-1: Same voice
  - Given the voice tests from before this row
  - When they run on the package
  - Then each passes unchanged
- [ ] AC-2: Images
  - Given the Dockerfile of `canvas-web`
  - When CI builds it
  - Then the build finds the package

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: none
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
