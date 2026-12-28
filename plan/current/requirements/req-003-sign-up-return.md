---
title: "Requirement: REQ-003 - Sign-up return"
summary: "A person who registers from an invite link lands on the invited board."
status: "active"
version: "0.77.0"
---
# Requirement: REQ-003 - Sign-up return

**Feature:** 0000096-registration-policy
**Source:** US-003, AC-006, AC-007, AC-008
**Priority:** must-have

## User Story

As an invited person, I want to register and land on the board that invited me. Then the mail step doesn't lose my invite.

## Functional Requirements
- The page reads an error callback, takes its query out of the address, and puts the board address back.
- After `authentication_expired`, the page starts sign-in again, once.
- A tab with no record of the sign-in tells the person to go back to the first tab, or to sign in there.

## Acceptance Criteria
- [ ] AC-1: First tab
  - Given a person who registered from an invite link
  - When they open the mail link in a second tab
  - Then the first tab signs in and joins the board
- [ ] AC-2: Mail tab
  - Given the same person
  - When the second tab returns to the page
  - Then it says that the sign-in started in another tab, and offers **Sign in**
- [ ] AC-3: No loop
  - Given a sign-in that expired twice in a row
  - When the page reads the second error
  - Then it shows **Sign in** and keeps the board address

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: the callback query from Keycloak
- [ ] Allowed character pattern: `code`, `error`, `error_description`, and `state`
- [ ] maximum length: the limits of the browser
- [ ] Failure behaviour: the page shows **Sign in**
- [ ] Logging policy: none
