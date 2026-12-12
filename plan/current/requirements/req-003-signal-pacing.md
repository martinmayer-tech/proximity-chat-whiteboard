---
title: "Requirement: REQ-003 - Signal pacing"
summary: "Outbound signals queue in order and leave at no more than 50 in any 1000 ms window."
status: "active"
version: "0.24.0"
---
# Requirement: REQ-003 - Signal pacing

**Feature:** 0000036-voice-link-recovery
**Source:** US-003
**Priority:** must-have

## User Story

As a person among 8 close voices, I want every link to connect, so that I hear all of them.

## Functional Requirements
- A token bucket holds 10 sends and refills 40 a second.
- The queue keeps the order of signals. A leave clears the queue and its timer.

## Acceptance Criteria
- [ ] AC-1: A burst stays under the relay cap
  - Given 96 signals queued at once
  - When the pacer drains them
  - Then no 1000 ms window holds more than 50 sends, and the relay cap of 60 lets every send through
- [ ] AC-2: Every signal leaves in order
  - Given the same burst
  - When the pacer drains it
  - Then all 96 leave in the order queued
- [ ] AC-3: A leave clears the queue
  - Given a mesh with queued signals
  - When the person leaves
  - Then no queued signal leaves afterwards

## Non-Functional Requirements
- A burst of 96 signals drains within 2.5 seconds.

## Dependencies
- None.

## Input Validation

- [ ] Input source: stateless signals relayed by `sync-server`, and browser events
- [ ] Allowed character pattern: as `board-model` signal rules define
- [ ] maximum length: as the relay allows
- [ ] Failure behaviour: drop the step and leave the link to rebuild
- [ ] Logging policy: no logging of signal content
