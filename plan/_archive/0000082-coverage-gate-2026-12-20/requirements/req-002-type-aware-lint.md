---
title: "Requirement: REQ-002 - Type-aware lint"
summary: "ESLint runs `recommendedTypeChecked`, and the workspace passes with zero warnings."
status: "active"
version: "0.64.0"
---
# Requirement: REQ-002 - Type-aware lint

**Feature:** 0000082-coverage-gate
**Source:** US-001, AC-002
**Priority:** must-have

## User Story

As a maintainer, I want CI to measure coverage and run type-aware lint. Then a drop in tests or an unsafe promise fails the build.

## Functional Requirements
- `eslint.config.js` uses `recommendedTypeChecked` with `projectService`.
- `no-explicit-any` and `no-floating-promises` are errors.
- Plain JavaScript files skip type-aware rules.

## Acceptance Criteria
- [ ] AC-1: Typed rules on
  - Given `eslint.config.js`
  - When a test reads it
  - Then it holds `recommendedTypeChecked` and `no-floating-promises`
- [ ] AC-2: Clean workspace
  - Given the workspace
  - When `pnpm run lint` runs
  - Then it exits zero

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
