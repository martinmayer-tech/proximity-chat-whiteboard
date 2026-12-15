---
title: "Requirement: REQ-001 - First within"
summary: "The voice tests retry a read up to three times against their current limits."
status: "active"
version: "0.38.0"
---
# Requirement: REQ-001 - First within

**Feature:** 0000065-voice-test-limits
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I want voice tests that ignore one slow read, so that CI fails only on real faults.

## Functional Requirements
- `firstWithin` returns the first read within the limit, else the closest read.
- The zoom level and range link checks use it with 3 tries and their current limits.

## Acceptance Criteria
- [ ] AC-1: A slow read doesn't count
  - Given reads of 1.2, 0.4, and 0.1 against a limit of 1
  - When `firstWithin` runs
  - Then it returns 0.4 after two reads
- [ ] AC-2: The tests keep their limits
  - Given the zoom level and range link checks
  - When they run
  - Then each uses `firstWithin` with its earlier limit

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none, test code only
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
