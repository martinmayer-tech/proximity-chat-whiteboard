---
title: "Requirement: REQ-002 - Voice cap under load"
summary: "With 20 people in range, links stay mutual and within the cap."
status: "active"
version: "0.55.0"
---
# Requirement: REQ-002 - Voice cap under load

**Feature:** 0000069-board-load-check
**Source:** US-002
**Priority:** must-have

## User Story

As a person in a crowd, I want voice to link only my nearest people, so that my browser copes.

## Functional Requirements
- `meshLinks` runs for 20 people in range.
- Each person links to at most 8 others, and every link is mutual.

## Acceptance Criteria
- [ ] AC-1: Links stay within the cap
  - Given 20 people in voice range
  - When each runs `meshLinks`
  - Then each has at most 8 links
- [ ] AC-2: Links are mutual
  - Given the same 20 people
  - When each runs `meshLinks`
  - Then every link appears at both ends and everyone has at least one link

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none, test config
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
