---
title: "Requirement: REQ-002 - Shared limits"
summary: "One person can no longer fill the memory of the service, or the network of a listener."
status: "active"
version: "0.87.0"
---
# Requirement: REQ-002 - Shared limits

**Feature:** 0000123-service-load-check
**Source:** US-002, AC-004, AC-005
**Priority:** must-have

## User Story

As a company, I want one person to be unable to stop the chat of everyone.

## Functional Requirements
- The service keeps messages under a byte limit per app and in total, and drops the oldest of empty spaces first.
- The SDK takes one microphone track per person, and the service removes a person who publishes more.

## Acceptance Criteria
- [ ] AC-1: Memory
  - Given one person fills many spaces with the largest messages
  - When the limit is full
  - Then memory stays under it, and the oldest messages of empty spaces go first
- [ ] AC-2: Tracks
  - Given a changed page publishes several voices
  - When others listen
  - Then each takes one of them

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: a text message and a published track
- [ ] Allowed character pattern: at most 500 characters, and one voice
- [ ] maximum length: a message
- [ ] Failure behaviour: an old message goes, or the person leaves the audio
- [ ] Logging policy: none
