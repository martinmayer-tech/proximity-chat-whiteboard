---
title: "Requirement: REQ-001 - Token panel with Keycloak"
summary: "A real sign-in issues and revokes a token through the panel."
status: "active"
version: "0.52.0"
---
# Requirement: REQ-001 - Token panel with Keycloak

**Feature:** 0000066-keycloak-feature-tests
**Source:** US-001
**Priority:** must-have

## User Story

As a signed-in person, I want the token panel to work with my real sign-in, so that agents can join my boards.

## Functional Requirements
- The panel issues a token with the person's Keycloak access token.
- The issued token reads the board, and a revoked token gets 401.

## Acceptance Criteria
- [ ] AC-1: Issue and use a token
  - Given a person signed in through Keycloak
  - When they issue a read token for the board in the panel
  - Then the token reads the board's notes through the API
- [ ] AC-2: Revoke a token
  - Given an issued token
  - When the person revokes it in the panel
  - Then the API answers 401 for that token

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
