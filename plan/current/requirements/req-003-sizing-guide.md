---
title: "Requirement: REQ-003 - Sizing guide and review"
summary: "The docs say what 20 people cost, and a security review covers the whole service."
status: "active"
version: "0.87.0"
---
# Requirement: REQ-003 - Sizing guide and review

**Feature:** 0000123-service-load-check
**Source:** US-001, AC-004, AC-005
**Priority:** must-have

## User Story

As an operator, I want to size the server.

## Functional Requirements
- A sizing page with the measured numbers and their conditions.
- A security review of the whole service and its deployment files.

## Acceptance Criteria
- [ ] AC-1: Numbers
  - Given the sizing page
  - When a reader looks for processor, memory, and traffic
  - Then each number names its test and date
- [ ] AC-2: Review
  - Given the review's findings
  - When the row ships
  - Then each one above low has a fix or a backlog entry

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: none
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
