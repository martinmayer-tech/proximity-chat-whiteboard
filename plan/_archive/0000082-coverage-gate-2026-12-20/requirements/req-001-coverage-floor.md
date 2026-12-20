---
title: "Requirement: REQ-001 - Coverage floor"
summary: "Each package measures V8 coverage of its source and fails below a floor."
status: "active"
version: "0.64.0"
---
# Requirement: REQ-001 - Coverage floor

**Feature:** 0000082-coverage-gate
**Source:** US-001, AC-001, AC-003
**Priority:** must-have

## User Story

As a maintainer, I want CI to measure coverage and run type-aware lint. Then a drop in tests or an unsafe promise fails the build.

## Functional Requirements
- Each package's `test` script runs `vitest run --coverage`.
- Each config sets provider `v8`, includes `src/`, excludes tests, and sets `thresholds` at the measured figure rounded down.
- The CI unit job prints a text summary.

## Acceptance Criteria
- [ ] AC-1: Coverage runs
  - Given a package with a coverage config
  - When its `test` script runs
  - Then it prints a coverage summary and exits zero
- [ ] AC-2: A drop fails
  - Given a floor above the measured figure
  - When the `test` script runs
  - Then it exits non-zero

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none, config only
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the command exits non-zero
- [ ] Logging policy: tool output only
