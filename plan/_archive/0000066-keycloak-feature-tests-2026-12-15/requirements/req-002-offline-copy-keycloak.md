---
title: "Requirement: REQ-002 - Offline copy with Keycloak"
summary: "The offline copy carries the Keycloak subject, and sign-out deletes it."
status: "active"
version: "0.52.0"
---
# Requirement: REQ-002 - Offline copy with Keycloak

**Feature:** 0000066-keycloak-feature-tests
**Source:** US-002
**Priority:** must-have

## User Story

As a person who signs out on a shared computer, I want my offline copy gone, so that the next person can't read it.

## Functional Requirements
- The offline copy name holds the person's subject.
- Sign-out deletes that copy.

## Acceptance Criteria
- [ ] AC-1: The copy carries the subject
  - Given a person signed in through Keycloak on a board
  - When the page opens the board
  - Then an IndexedDB copy named with the person's subject exists
- [ ] AC-2: Sign-out deletes the copy
  - Given that copy
  - When the person signs out
  - Then no copy with the subject remains

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none, test code
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
