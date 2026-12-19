---
title: "Requirement: REQ-002 - Long relay call"
summary: "A relay-only call stays up past the expiry of its first credential."
status: "active"
version: "0.60.0"
---
# Requirement: REQ-002 - Long relay call

**Feature:** 0000075-credential-renewal
**Source:** US-001, AC-002
**Priority:** must-have

## User Story

As a person on a long relayed call, I want the page to renew relay credentials, so that my call stays up.

## Functional Requirements
- The relay suite runs with `TURN_TTL_SECONDS=60`, and coturn caps allocations at 30 seconds.

## Acceptance Criteria
- [ ] AC-1: The call outlives its credential
  - Given a relay-only call between two pages with a 60-second credential
  - When 100 seconds pass
  - Then the link stays connected on a relay path, and received bytes keep growing

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: none
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
