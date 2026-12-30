---
title: "Requirement: REQ-002 - The app owns its setup"
summary: "The guides put the realm changes and the secret into the app's repository."
status: "active"
version: "0.88.1"
---
# Requirement: REQ-002 - The app owns its setup

**Feature:** 0000127-app-owned-setup
**Source:** US-002, AC-002
**Priority:** must-have

## User Story

As an app developer, I want the realm changes in my own repository.

## Functional Requirements
- The guides name both ways to set up Keycloak, and say which one a rebuild repeats.

## Acceptance Criteria
- [ ] AC-1: Both ways
  - Given the install guide and the Event Storming guide
  - When a reader sets up Keycloak
  - Then the app's own script comes first, and `setup-keycloak.sh` is the other way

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
