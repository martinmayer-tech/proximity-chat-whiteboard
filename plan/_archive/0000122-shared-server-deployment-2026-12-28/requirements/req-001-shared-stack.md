---
title: "Requirement: REQ-001 - Shared stack"
summary: "The service runs beside another stack, and uses its Caddy, Keycloak, and coturn."
status: "active"
version: "0.86.0"
---
# Requirement: REQ-001 - Shared stack

**Feature:** 0000122-shared-server-deployment
**Source:** US-001, US-002, AC-001, AC-002, AC-003
**Priority:** must-have

## User Story

As an operator, I want to add the service to a server that runs another app.

## Functional Requirements
- Compose files, Caddy blocks, and a relay rule in `deploy/shared-server/`.
- A stub of the other stack for the rehearsal.

## Acceptance Criteria
- [ ] AC-1: Beside
  - Given a running stub of the other stack
  - When the service starts, restarts, and stops
  - Then the other containers keep running
- [ ] AC-2: Through Caddy
  - Given two signed-in browsers
  - When they join a space
  - Then they read and hear each other
- [ ] AC-3: Relay only
  - Given a browser that can use only the relay
  - When it joins voice
  - Then it hears the other person, and the relay refuses any other private address

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the operator's `.env`
- [ ] Allowed character pattern: Compose stops on a missing value
- [ ] maximum length: none
- [ ] Failure behaviour: a named missing variable
- [ ] Logging policy: none
