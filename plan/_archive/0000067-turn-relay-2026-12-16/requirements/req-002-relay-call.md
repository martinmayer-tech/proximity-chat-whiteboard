---
title: "Requirement: REQ-002 - Relay call"
summary: "Two pages limited to relay paths connect and receive audio through coturn."
status: "active"
version: "0.53.0"
---
# Requirement: REQ-002 - Relay call

**Feature:** 0000067-turn-relay
**Source:** US-002
**Priority:** must-have

## User Story

As a person on a blocked network, I want my call to connect through the relay, so that I can talk.

## Functional Requirements
- Compose runs coturn under the `turn` profile.
- A relay suite runs two pages with the relay policy against coturn in CI.

## Acceptance Criteria
- [ ] AC-1: A relay-only call connects
  - Given two pages limited to relay paths, and a running coturn
  - When both join voice
  - Then each receives audio from the other
- [ ] AC-2: Only the relay carries the call
  - Given the same relay-only call
  - When the test reads each page's voice stats
  - Then each chosen path type reads `relay`, never `host`

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: `VITE_ICE_POLICY`
- [ ] Allowed character pattern: `relay` or anything else
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
