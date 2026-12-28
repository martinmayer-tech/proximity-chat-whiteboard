---
title: "Requirement: REQ-001 - Twenty voices"
summary: "A check puts 20 people in one space, and measures what they hear and cost."
status: "active"
version: "0.87.0"
---
# Requirement: REQ-001 - Twenty voices

**Feature:** 0000123-service-load-check
**Source:** US-001, US-002, AC-001, AC-002, AC-003
**Priority:** must-have

## User Story

As a company, I want 20 people in one space to hear each other.

## Functional Requirements
- `pnpm run load-check` starts everything, measures, prints a table, and ends.
- CI runs it with fixed limits.

## Acceptance Criteria
- [ ] AC-1: Everyone hears everyone
  - Given 20 people in range
  - When they talk for 60 seconds
  - Then each gets sound from the 19 others for the whole time
- [ ] AC-2: Limits
  - Given the check ends
  - When a number is past its limit
  - Then the check fails and names it
- [ ] AC-3: Change
  - Given people move and drop out
  - When one person leaves
  - Then the others keep their sound

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the number of people and seconds
- [ ] Allowed character pattern: both have an upper bound
- [ ] maximum length: 20 people, 60 seconds
- [ ] Failure behaviour: a message and a non-zero exit
- [ ] Logging policy: none
