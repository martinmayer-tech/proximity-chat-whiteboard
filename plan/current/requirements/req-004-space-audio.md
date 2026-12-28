---
title: "Requirement: REQ-004 - Space audio"
summary: "LiveKit carries voices to the people in range, and a removed person stays out."
status: "active"
version: "0.84.0"
---
# Requirement: REQ-004 - Space audio

**Feature:** 0000115-proximity-server
**Source:** US-003, AC-004
**Priority:** must-have

## User Story

As a person in a space, I want to hear the people near me.

## Functional Requirements
- An audio token holds one room and one peer, and lasts 30 seconds.
- The service removes any participant who is not a live peer with voice on.

## Acceptance Criteria
- [ ] AC-1: Speaker's list
  - Given a listener whom the speaker left out
  - When they ask for the voice
  - Then no audio arrives
- [ ] AC-2: Removal
  - Given a removed person with an old token
  - When they join the audio again
  - Then the service removes them at once

## Non-Functional Requirements
- None.

## Dependencies
- REQ-003.

## Input Validation

- [ ] Input source: webhooks
- [ ] Allowed character pattern: a signature of the shared key
- [ ] maximum length: 64 KiB
- [ ] Failure behaviour: 401
- [ ] Logging policy: ids only
