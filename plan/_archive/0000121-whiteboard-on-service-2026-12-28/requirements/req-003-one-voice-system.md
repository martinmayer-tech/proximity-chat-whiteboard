---
title: "Requirement: REQ-003 - One voice system"
summary: "The old voice code, settings, and CI steps are gone, and each behaviour keeps a test."
status: "active"
version: "0.85.0"
---
# Requirement: REQ-003 - One voice system

**Feature:** 0000121-whiteboard-on-service
**Source:** US-003, AC-004, AC-005
**Priority:** must-have

## User Story

As an operator, I want one voice system to run.

## Functional Requirements
- The signal relay, the relay credentials, and the direct links go, with their settings and tests.
- Voice tests run against LiveKit in the engines of today.

## Acceptance Criteria
- [ ] AC-1: Nothing left
  - Given the repository
  - When a search looks for the old names
  - Then only records of the past hold them
- [ ] AC-2: Tests
  - Given each old voice behaviour
  - When CI runs
  - Then a test on the new path covers it, or the changelog says why it went

## Non-Functional Requirements
- None.

## Dependencies
- REQ-002.

## Input Validation

- [ ] Input source: none
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
