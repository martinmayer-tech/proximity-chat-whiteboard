---
title: "Requirement: REQ-002 - Sizing guide and review"
summary: "The docs say what 20 people cost, and a security review covers the whole service."
status: "active"
version: "0.87.0"
---
# Requirement: REQ-002 - Sizing guide and review

**Feature:** 0000123-service-load-check
**Source:** US-001, AC-004, AC-005
**Priority:** must-have

## User Story

As an operator, I want to size the server.

## Functional Requirements
- The service keeps messages under a byte limit per app and in total, and drops the oldest of empty spaces first.
- The SDK takes one microphone track per person, and the service removes a person who publishes more.
- A sizing page with the measured numbers and their conditions.
- A security review of the whole service and its deployment files.

## Acceptance Criteria
- [ ] AC-1: Numbers
  - Given the sizing page
  - When a reader looks for processor, memory, and traffic
  - Then each number names its test and date
- [ ] AC-2: Memory
  - Given one person fills many spaces with the largest messages
  - When the limit is full
  - Then memory stays under it, and the oldest messages of empty spaces go first
- [ ] AC-3: Tracks
  - Given a changed page publishes several voices
  - When others listen
  - Then each takes one of them
- [ ] AC-4: Review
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
