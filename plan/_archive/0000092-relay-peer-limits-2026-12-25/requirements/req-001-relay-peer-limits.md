---
title: "Requirement: REQ-001 - Relay peer limits"
summary: "One peer limits file denies special-use peers, turns off TCP relay, and sets quotas. Compose and CI load it."
status: "active"
version: "0.71.0"
---
# Requirement: REQ-001 - Relay peer limits

**Feature:** 0000092-relay-peer-limits
**Source:** US-001, AC-001, AC-002, AC-003
**Priority:** must-have

## User Story

As an operator, I want the relay to refuse private peers. Then a relay credential can't reach services inside my network.

## Functional Requirements
- `deploy/turn/peer-limits.conf` denies each special-use IPv4 and IPv6 range from RFC 6890.
- The file sets `no-tcp-relay`, `no-multicast-peers`, `user-quota=48`, and `total-quota=1200`.
- Compose and CI mount the file read-only and start coturn with `-c` on it.
- Only CI adds `--allowed-peer-ip=127.0.0.1`, for its browser suites.

## Acceptance Criteria
- [ ] AC-1: Denied ranges
  - Given the peer limits file
  - When a test reads it
  - Then each special-use range has a `denied-peer-ip` line, and no line allows a peer
- [ ] AC-2: No TCP relay, with quotas
  - Given the peer limits file
  - When a test reads it
  - Then it turns off TCP relay and multicast peers, and sets both quotas
- [ ] AC-3: Both relays load it
  - Given the Compose file and the App CI workflow
  - When a test reads them
  - Then both load the file with `-c`, and only CI opens 127.0.0.1

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: TURN CreatePermission and Allocate requests
- [ ] Allowed character pattern: not applicable, coturn parses the peer address
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the relay answers 403 for a denied peer
- [ ] Logging policy: coturn logs the refusal with no credential
