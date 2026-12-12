---
title: "Requirement: REQ-001 - Cancelled join"
summary: "A leave during the microphone wait releases the microphone."
status: "active"
version: "0.24.0"
---
# Requirement: REQ-001 - Cancelled join

**Feature:** 0000036-voice-link-recovery
**Source:** US-001
**Priority:** must-have

## User Story

As a person, I want a cancelled join to release my microphone, so that nothing records me after I leave.

## Functional Requirements
- Each join takes an attempt number. A leave ends the current attempt.
- A join whose attempt ended stops every new track and changes nothing else.

## Acceptance Criteria
- [ ] AC-1: A leave during the wait releases the microphone
  - Given a join that waits for the microphone
  - When the person leaves, and then the microphone arrives
  - Then every new track stops, voice reads `off`, and no voice state publishes
- [ ] AC-2: A second join keeps only its own microphone
  - Given a join that waits, then a leave and a second join
  - When both microphones arrive, the first one last
  - Then the first one's tracks stop, and voice reads `on` with the second one

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: stateless signals relayed by `sync-server`, and browser events
- [ ] Allowed character pattern: as `board-model` signal rules define
- [ ] maximum length: as the relay allows
- [ ] Failure behaviour: drop the step and leave the link to rebuild
- [ ] Logging policy: no logging of signal content
