---
title: "Requirement: REQ-002 - Setup script and guide"
summary: "A script adds the Keycloak parts, and a guide lists every step."
status: "active"
version: "0.86.0"
---
# Requirement: REQ-002 - Setup script and guide

**Feature:** 0000122-shared-server-deployment
**Source:** US-003, AC-004, AC-005
**Priority:** must-have

## User Story

As an operator, I want each step to be safe to repeat.

## Functional Requirements
- `setup-keycloak.sh` adds the audience mapper and the backend client of an app.
- The guide covers checks, steps, undo, and what only the human can do.

## Acceptance Criteria
- [ ] AC-1: Repeat
  - Given a realm that the script changed
  - When it runs again
  - Then nothing changes
- [ ] AC-2: Tokens
  - Given a token of the page and one of the backend
  - When the service checks them
  - Then both pass, and a token without the audience does not

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: the realm, the page's client, and the backend's name
- [ ] Allowed character pattern: fixed patterns
- [ ] maximum length: none
- [ ] Failure behaviour: a message and a non-zero exit
- [ ] Logging policy: no secret in any output
