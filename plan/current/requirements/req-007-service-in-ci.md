---
title: "Requirement: REQ-007 - Service in CI"
summary: "CI tests, mutates, builds, and starts the service."
status: "active"
version: "0.84.0"
---
# Requirement: REQ-007 - Service in CI

**Feature:** 0000115-proximity-server
**Source:** US-001, AC-007
**Priority:** must-have

## User Story

As the agent, I want CI to catch a fault in the service.

## Functional Requirements
- Coverage and mutation floors hold for both packages.
- The Compose stack starts the service with Keycloak and LiveKit.

## Acceptance Criteria
- [ ] AC-1: Stack
  - Given the Compose stack
  - When CI starts it
  - Then the service answers, and a real Keycloak token passes

## Non-Functional Requirements
- None.

## Dependencies
- REQ-006.

## Input Validation

- [ ] Input source: none
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
