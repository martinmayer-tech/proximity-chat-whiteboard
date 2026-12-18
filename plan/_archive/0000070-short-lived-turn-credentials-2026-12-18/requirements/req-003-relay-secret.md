---
title: "Requirement: REQ-003 - Relay secret"
summary: "Compose and the relay suite run coturn on the shared secret."
status: "active"
version: "0.56.0"
---
# Requirement: REQ-003 - Relay secret

**Feature:** 0000070-short-lived-turn-credentials
**Source:** US-002, AC-003
**Priority:** must-have

## User Story

As a person joining voice, I want the page to fetch fresh credentials, so that my call still reaches the relay.

## Functional Requirements
- Compose runs coturn with `--use-auth-secret` and passes `TURN_SECRET` to both coturn and `sync-server`.
- The relay suite builds the page with no TURN password.

## Acceptance Criteria
- [ ] AC-1: A call connects through the relay with minted credentials
  - Given coturn on `TURN_SECRET` and a page with no static TURN server
  - When two pages join voice
  - Then they connect on a relay path

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001, REQ-002.

## Input Validation

- [ ] Input source: `TURN_SECRET`
- [ ] Allowed character pattern: any
- [ ] maximum length: 512
- [ ] Failure behaviour: coturn refuses to start without it
- [ ] Logging policy: none
