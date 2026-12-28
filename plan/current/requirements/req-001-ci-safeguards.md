---
title: "Requirement: REQ-001 - CI safeguards"
summary: "CI refuses libraries with serious known faults and commits that hold secrets."
status: "active"
version: "0.80.0"
---
# Requirement: REQ-001 - CI safeguards

**Feature:** 0000097-repo-safeguards
**Source:** US-001, US-002, AC-001, AC-002, AC-003
**Priority:** must-have

## User Story

As a maintainer, I want CI to stop serious library faults and secrets before a merge.

## Functional Requirements
- The job `audit` runs `pnpm audit` for all libraries and fails at high or critical.
- The job `secrets` scans every commit of the history and hides the values in its log.
- The scan allows two exact made-up values.

## Acceptance Criteria
- [ ] AC-1: Audit
  - Given the locked libraries
  - When the job runs
  - Then it passes, and a library with a high advisory fails it
- [ ] AC-2: Secrets
  - Given a branch that adds and then removes a token
  - When the job runs
  - Then it fails and names the commit
- [ ] AC-3: Made-up values
  - Given the test files
  - When the job runs
  - Then it passes, and another token in the same file fails it

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the lockfile and the Git history
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: the job fails
- [ ] Logging policy: the scan hides each value that it finds
