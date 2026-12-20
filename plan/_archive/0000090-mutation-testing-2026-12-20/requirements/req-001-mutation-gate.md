---
title: "Requirement: REQ-001 - Mutation gate"
summary: "Each package runs Stryker with a break threshold, and CI runs it."
status: "active"
version: "0.65.0"
---
# Requirement: REQ-001 - Mutation gate

**Feature:** 0000090-mutation-testing
**Source:** US-001, AC-001, AC-002
**Priority:** must-have

## User Story

As a maintainer, I want CI to mutate the code and run the unit tests. Then a test suite that misses faults fails the build.

## Functional Requirements
- Each package has `stryker.config.json` with the Vitest runner, per-test coverage, and `thresholds.break`.
- Each package has a `mutation` script.
- The App CI workflow has a `mutation` job with one leg per package and a time limit.

## Acceptance Criteria
- [ ] AC-1: Configs and job exist
  - Given each package and the App CI workflow
  - When a test reads them
  - Then each package has a break threshold and a `mutation` script, and CI runs each one
- [ ] AC-2: A weak suite fails
  - Given a break threshold above the measured score
  - When the `mutation` script runs
  - Then it exits non-zero

## Non-Functional Requirements
- Each CI leg ends within 30 minutes.

## Dependencies
- REQ-001 of 0000082-coverage-gate.

## Input Validation

- [ ] Input source: none, config only
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the script exits non-zero
- [ ] Logging policy: tool output only
