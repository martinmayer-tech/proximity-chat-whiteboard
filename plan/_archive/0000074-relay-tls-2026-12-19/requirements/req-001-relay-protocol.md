---
title: "Requirement: REQ-001 - Relay protocol"
summary: "Voice stats report the relay protocol of each chosen path."
status: "active"
version: "0.59.0"
---
# Requirement: REQ-001 - Relay protocol

**Feature:** 0000074-relay-tls
**Source:** US-001, AC-001
**Priority:** must-have

## User Story

As a person on a TLS-only network, I want the relay to accept TURN over TLS, so that my call connects.

## Functional Requirements
- `stats()` reads `relayProtocol` from the chosen local candidate.

## Acceptance Criteria
- [ ] AC-1: A relay path reports its protocol
  - Given a chosen local candidate of type `relay` with `relayProtocol` `tls`
  - When the page reads voice stats
  - Then the link reports `relayProtocol: "tls"`
- [ ] AC-2: Other paths report none
  - Given a chosen host candidate
  - When the page reads voice stats
  - Then the link reports `relayProtocol: null`

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: browser stats
- [ ] Allowed character pattern: any string
- [ ] maximum length: none
- [ ] Failure behaviour: a missing value reads as null
- [ ] Logging policy: none
