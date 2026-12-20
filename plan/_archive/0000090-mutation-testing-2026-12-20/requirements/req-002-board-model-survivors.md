---
title: "Requirement: REQ-002 - Board model survivors"
summary: "Tests kill the surviving mutants in board-model."
status: "active"
version: "0.65.0"
---
# Requirement: REQ-002 - Board model survivors

**Feature:** 0000090-mutation-testing
**Source:** US-001, AC-003
**Priority:** must-have

## User Story

As a maintainer, I want CI to mutate the code and run the unit tests. Then a test suite that misses faults fails the build.

## Functional Requirements
- New tests kill `board-model` survivors that change behaviour.
- The `board-model` break threshold rises to the new score, rounded down.

## Acceptance Criteria
- [ ] AC-1: Score rises
  - Given the first `board-model` mutation score
  - When the new tests run under Stryker
  - Then the score is higher, and the threshold matches it
- [ ] AC-2: Docs list survivors
  - Given the survivors left after the new tests
  - When the run ends
  - Then `src/board-model/docs/test-coverage.md` lists each one as equivalent or deferred

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: none, tests only
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the test fails
- [ ] Logging policy: tool output only
