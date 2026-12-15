---
title: "Requirement: REQ-001 - Same user tabs"
summary: "Voice skips peers that share the own user id."
status: "active"
version: "0.46.0"
---
# Requirement: REQ-001 - Same user tabs

**Feature:** 0000054-voice-same-user-tabs
**Source:** US-001
**Priority:** must-have

## User Story

As a person with two tabs, I want no call between my tabs, so that I hear no echo.

## Functional Requirements
- `voicePeers` skips a peer whose presence user id equals the own user id.
- The page sets the mesh own user id from the sync.

## Acceptance Criteria
- [ ] AC-1: Own tabs get no call
  - Given two awareness states with the own user id
  - When the mesh lists voice peers
  - Then the list leaves out the own tabs
- [ ] AC-2: Other people keep their call
  - Given an awareness state with another user id
  - When the mesh lists voice peers
  - Then the list holds that peer

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none, awareness state
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
