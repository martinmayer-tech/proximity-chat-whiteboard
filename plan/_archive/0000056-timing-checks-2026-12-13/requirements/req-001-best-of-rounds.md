---
title: "Requirement: REQ-001 - Best of rounds"
summary: "Timing tests warm up and keep the best of several rounds, with their current limits."
status: "active"
version: "0.31.0"
---
# Requirement: REQ-001 - Best of rounds

**Feature:** 0000056-timing-checks
**Source:** US-001
**Priority:** must-have

## User Story

As a maintainer, I want timing tests that ignore runner pauses, so that CI fails only on real slowdowns.

## Functional Requirements
- `bestAverage` runs one untimed round, then returns the lowest average over the timed rounds.
- The three timing tests use it with 5 rounds and their current limits.

## Acceptance Criteria
- [ ] AC-1: A paused round doesn't count
  - Given a fake clock that adds a long pause to one timed round
  - When `bestAverage` times a function
  - Then it returns the average of a round without the pause
- [ ] AC-2: The tests keep their limits
  - Given the spatial mapping, range rules, and link cap rule tests
  - When they run
  - Then each uses `bestAverage` with its earlier limit

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: test code only
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: a slow best round fails the test
- [ ] Logging policy: none
