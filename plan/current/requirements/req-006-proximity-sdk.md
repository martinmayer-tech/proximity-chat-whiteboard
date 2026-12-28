---
title: "Requirement: REQ-006 - Proximity SDK"
summary: "A page joins a space, moves, talks, and types with a few calls."
status: "active"
version: "0.84.0"
---
# Requirement: REQ-006 - Proximity SDK

**Feature:** 0000115-proximity-server
**Source:** US-001, AC-006
**Priority:** must-have

## User Story

As an app developer, I want no WebRTC code in my app.

## Functional Requirements
- The SDK follows the contract, joins again after a drop, and renews tokens.
- The SDK places each voice by the rules of `proximity-model`.

## Acceptance Criteria
- [ ] AC-1: Sample page
  - Given a page on another origin
  - When two people join, talk, and type
  - Then each hears and reads the other in Chromium, Firefox, and WebKit
- [ ] AC-2: Load
  - Given a page that never joins voice
  - When it loads the SDK
  - Then it fetches no LiveKit code

## Non-Functional Requirements
- None.

## Dependencies
- REQ-004, REQ-005.

## Input Validation

- [ ] Input source: frames from the service
- [ ] Allowed character pattern: the contract
- [ ] maximum length: none
- [ ] Failure behaviour: the SDK drops a frame it can't read
- [ ] Logging policy: none
