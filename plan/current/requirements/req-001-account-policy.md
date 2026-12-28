---
title: "Requirement: REQ-001 - Account policy"
summary: "New accounts prove their email address, hold a long password, and wait after repeated failures."
status: "active"
version: "0.77.0"
---
# Requirement: REQ-001 - Account policy

**Feature:** 0000096-registration-policy
**Source:** US-001, AC-001, AC-002, AC-003
**Priority:** must-have

## User Story

As an operator, I want each account to prove its email address and hold a long password. Then bulk and guessed accounts cost more.

## Functional Requirements
- The realm checks the email address of each account before its first sign-in.
- A password holds at least 12 characters and matches neither the username nor the email address.
- After 10 failed sign-ins, an account waits 1 minute. Each 10 more failures add a minute, up to 15, and no lock is permanent.
- A mail link lasts 1 hour.

## Acceptance Criteria
- [ ] AC-1: Email check
  - Given a person who registered
  - When they have not opened the mail link
  - Then they have no session, and the page asks them to check their mail
- [ ] AC-2: Password rule
  - Given the registration form
  - When a person enters an 8-character password, or their own username
  - Then Keycloak refuses it and says why
- [ ] AC-3: Wait
  - Given an account with 10 failed sign-ins in a row
  - When its owner enters the right password at once
  - Then Keycloak refuses it

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the registration and sign-in forms of Keycloak
- [ ] Allowed character pattern: the rules of Keycloak
- [ ] maximum length: the rules of Keycloak
- [ ] Failure behaviour: Keycloak shows the form again with the reason
- [ ] Logging policy: Keycloak logs the event and never the password
