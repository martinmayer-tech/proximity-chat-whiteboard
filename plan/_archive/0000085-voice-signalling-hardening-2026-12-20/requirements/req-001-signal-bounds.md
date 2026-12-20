---
title: "Requirement: REQ-001 - Signal bounds"
summary: "The page drops stale answers and caps queued candidates."
status: "active"
version: "0.68.0"
---
# Requirement: REQ-001 - Signal bounds

**Feature:** 0000085-voice-signalling-hardening
**Source:** US-001, AC-001, AC-002
**Priority:** must-have

## User Story

As a person in voice, I want my page to shrug off bad signals. Then one peer can't slow my board.

## Functional Requirements
- `onSignal` applies an answer only while the link sits in `have-local-offer`.
- A link queues at most 64 candidates before its remote description.

## Acceptance Criteria
- [ ] AC-1: Stale answer
  - Given a link that already holds its answer
  - When a second answer arrives
  - Then the page drops it and leaves the link as it was
- [ ] AC-2: Candidate flood
  - Given a link without a remote description
  - When 200 candidates arrive
  - Then the link queues 64 and applies those 64 once the description lands

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: voice signals from peers through sync-server
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: 64 queued candidates per link
- [ ] Failure behaviour: drop the signal
- [ ] Logging policy: none
