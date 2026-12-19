---
title: "Requirement: REQ-001 - Long soak job"
summary: "CI soaks one board with 100 clients for 10 minutes in its own job."
status: "active"
version: "0.61.0"
---
# Requirement: REQ-001 - Long soak job

**Feature:** 0000076-long-soak
**Source:** US-001, AC-001, AC-002
**Priority:** must-have

## User Story

As an operator, I want a long soak at the top client count, so that slow leaks show before release.

## Functional Requirements
- `app-ci.yml` has a `long-soak` job with PostgreSQL that runs the soak at 100 clients for 600 seconds.

## Acceptance Criteria
- [ ] AC-1: CI runs the long soak in its own job
  - Given the App CI workflow
  - When it runs
  - Then a `long-soak` job with PostgreSQL runs `soak` with `SOAK_CLIENTS=100` and `SOAK_SECONDS=600`
- [ ] AC-2: The long soak passes
  - Given 100 clients on one board for 600 seconds
  - When the soak ends
  - Then the heap stays within its bound, and every window holds a store

## Non-Functional Requirements
- The job stops within 20 minutes.

## Dependencies
- None.

## Input Validation

- [ ] Input source: workflow environment
- [ ] Allowed character pattern: digits
- [ ] maximum length: none
- [ ] Failure behaviour: `soakSettings` names a bad setting
- [ ] Logging policy: the soak prints one summary line
