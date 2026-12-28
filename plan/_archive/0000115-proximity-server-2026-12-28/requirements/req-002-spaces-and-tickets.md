---
title: "Requirement: REQ-002 - Spaces and tickets"
summary: "An app's backend admits one person to one space with a one-time ticket, and can remove them."
status: "active"
version: "0.84.0"
---
# Requirement: REQ-002 - Spaces and tickets

**Feature:** 0000115-proximity-server
**Source:** US-002, AC-002
**Priority:** must-have

## User Story

As an app owner, I want my backend to decide who enters.

## Functional Requirements
- A ticket works once, for 60 seconds, for one app, space, and person.
- A removal voids tickets, closes sockets, and ends the audio.

## Acceptance Criteria
- [ ] AC-1: One use
  - Given a used, expired, or foreign ticket
  - When a person joins with it
  - Then the socket closes with 4403
- [ ] AC-2: Two apps
  - Given two apps with the same space name
  - When people join both
  - Then neither sees the other's people or messages

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: a user id and a space name
- [ ] Allowed character pattern: the patterns of the contract
- [ ] maximum length: 128 characters
- [ ] Failure behaviour: 400
- [ ] Logging policy: none
