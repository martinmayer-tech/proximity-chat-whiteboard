---
title: "Requirement: REQ-002 - Dependency watch"
summary: "Dependabot watches dependencies, and every CI job has a timeout."
status: "active"
version: "0.69.0"
---
# Requirement: REQ-002 - Dependency watch

**Feature:** 0000086-web-and-container-hardening
**Source:** US-001, AC-004
**Priority:** must-have

## User Story

As an operator, I want images and builds locked down. Then a tag change or a missing setting can't weaken the site.

## Functional Requirements
- `.github/dependabot.yml` watches npm, GitHub Actions, and Docker each week.
- Every job in `app-ci.yml` sets `timeout-minutes`.

## Acceptance Criteria
- [ ] AC-1: Dependabot config
  - Given `.github/dependabot.yml`
  - When a test reads it
  - Then it lists npm, GitHub Actions, and Docker with a weekly schedule
- [ ] AC-2: Job timeouts
  - Given `app-ci.yml`
  - When a test reads it
  - Then every job sets `timeout-minutes`

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: repository config files
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the test fails
- [ ] Logging policy: none
