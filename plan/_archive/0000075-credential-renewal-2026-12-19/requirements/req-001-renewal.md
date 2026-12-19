---
title: "Requirement: REQ-001 - Renewal"
summary: "Voice renews TURN credentials before they expire and applies them to live links."
status: "active"
version: "0.60.0"
---
# Requirement: REQ-001 - Renewal

**Feature:** 0000075-credential-renewal
**Source:** US-001, AC-001
**Priority:** must-have

## User Story

As a person on a long relayed call, I want the page to renew relay credentials, so that my call stays up.

## Functional Requirements
- `turnSource` returns the servers with `expiresAt`.
- Voice renews at 80 per cent of the remaining lifetime and calls `setConfiguration` on each live link.

## Acceptance Criteria
- [ ] AC-1: Renewal reaches live links
  - Given voice on with a credential that expires in 100 seconds
  - When 80 seconds pass
  - Then voice fetches again and each live link gets the new servers
- [ ] AC-2: A failed renewal keeps the old servers
  - Given a renewal fetch that fails
  - When the timer fires
  - Then the links keep their servers and voice tries again after 30 seconds
- [ ] AC-3: Leave stops renewal
  - Given voice on with a renewal pending
  - When the person leaves
  - Then no further fetch happens

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: sync-server JSON
- [ ] Allowed character pattern: an ISO 8601 date-time
- [ ] maximum length: none
- [ ] Failure behaviour: an unreadable `expiresAt` means no renewal
- [ ] Logging policy: none
