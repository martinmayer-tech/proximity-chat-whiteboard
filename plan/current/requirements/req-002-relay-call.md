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
  - Then each receives audio, and each path type reads `relay`
- [ ] AC-2: The policy really limits paths
  - Given two pages limited to relay paths, and wrong TURN credentials
  - When both join voice
  - Then no audio flows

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
