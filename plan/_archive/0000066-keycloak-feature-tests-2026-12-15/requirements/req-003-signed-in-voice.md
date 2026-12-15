---
title: "Requirement: REQ-003 - Signed-in voice"
summary: "Signed-in people link voice with each other but not with their own tabs."
status: "active"
version: "0.52.0"
---
# Requirement: REQ-003 - Signed-in voice

**Feature:** 0000066-keycloak-feature-tests
**Source:** US-003
**Priority:** must-have

## User Story

As a signed-in person with two tabs, I want voice with others but not with my own tab, so that I hear no echo.

## Functional Requirements
- Two signed-in people link voice.
- One person's two tabs don't link to each other.

## Acceptance Criteria
- [ ] AC-1: Two people link
  - Given two signed-in people in voice on one board
  - When the mesh settles
  - Then each receives the other's audio
- [ ] AC-2: Own tabs don't link
  - Given one person in voice in two tabs
  - When the mesh settles
  - Then each tab links only to the other person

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
