---
title: "Requirement: REQ-003 - Live positions"
summary: "People in a space see who is there, where they are, and when they go."
status: "active"
version: "0.84.0"
---
# Requirement: REQ-003 - Live positions

**Feature:** 0000115-proximity-server
**Source:** US-003, AC-003
**Priority:** must-have

## User Story

As a person in a space, I want to see who is near.

## Functional Requirements
- The service batches moves and sends them at most every 50 ms.
- Limits hold per person, per space, and per app.

## Acceptance Criteria
- [ ] AC-1: Presence
  - Given two people in a space
  - When one joins, moves, and goes
  - Then the other gets each change
- [ ] AC-2: Limits
  - Given a client that sends too much or reads too slowly
  - When the service handles it
  - Then the others see no delay

## Non-Functional Requirements
- None.

## Dependencies
- REQ-002.

## Input Validation

- [ ] Input source: positions
- [ ] Allowed character pattern: finite numbers
- [ ] maximum length: 1e9
- [ ] Failure behaviour: 4400
- [ ] Logging policy: none
