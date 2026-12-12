---
title: "Requirement: REQ-002 - Lint CI step"
summary: "The unit job in app-ci.yml runs the lint command on each pull request."
status: "active"
version: "0.8.0"
---
# Requirement: REQ-002 - Lint CI step

**Feature:** 0000022-workspace-eslint
**Source:** US-002
**Priority:** must-have

## User Story

As a maintainer, I want CI to fail on a lint error, so that no pull request merges with one.

## Functional Requirements
- The `unit` job in `.github/workflows/app-ci.yml` runs `pnpm run lint` after install.

## Acceptance Criteria
- [ ] AC-1: Step present
  - Given `.github/workflows/app-ci.yml`
  - When the agent reads the `unit` job
  - Then a step named `Lint` runs `pnpm run lint`
- [ ] AC-2: Step passes
  - Given the pull request for this feature
  - When CI runs
  - Then the `unit` job passes with the lint step

## Non-Functional Requirements
- NFR-001.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: not applicable
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: a lint error fails the job
- [ ] Logging policy: none new
