---
title: "Requirement: REQ-002 - TLS relay call"
summary: "A relay-only call connects through a turns URL."
status: "active"
version: "0.59.0"
---
# Requirement: REQ-002 - TLS relay call

**Feature:** 0000074-relay-tls
**Source:** US-001, AC-002
**Priority:** must-have

## User Story

As a person on a TLS-only network, I want the relay to accept TURN over TLS, so that my call connects.

## Functional Requirements
- Compose starts coturn with TLS on 5349 when `/certs` holds `cert.pem` and `key.pem`.
- CI makes a self-signed certificate for 127.0.0.1 and runs the relay suite with `TURN_TRANSPORT=tls`.

## Acceptance Criteria
- [ ] AC-1: A call connects through the TLS relay
  - Given coturn with TLS and a page whose only TURN URL is `turns:`
  - When two pages join voice
  - Then each link reports a `relay` path with `relayProtocol` `tls`

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: `TURN_TRANSPORT`
- [ ] Allowed character pattern: `tls` or anything else
- [ ] maximum length: none
- [ ] Failure behaviour: anything but `tls` keeps the UDP and TCP URLs
- [ ] Logging policy: none
