---
title: "Requirement: REQ-001 - Session continuity"
summary: "The page sends each renewed token over its open socket."
status: "active"
version: "0.71.0"
---
# Requirement: REQ-001 - Session continuity

**Feature:** 0000091-audit-fixes
**Source:** US-001, AC-001, AC-002, AC-003
**Priority:** must-have

## User Story

As a person on a board, I want my call and view to survive a token refresh. Then a long talk never cuts out.

## Functional Requirements
- The page sends each renewed token over its open socket.
- The server checks a new token, compares the user, and moves the expiry timer.
- A voice offer with no answer goes out again.

## Acceptance Criteria
- [ ] AC-1: Token refresh
  - Given a signed-in person on an open board
  - When the page renews its token
  - Then the same socket stays open past the old expiry, and voice, camera, and editor stay
- [ ] AC-2: Wrong or missing refresh
  - Given an open socket
  - When the page sends a token of another user, or none
  - Then the server closes the socket
- [ ] AC-3: Silent peer
  - Given an offer that gets no answer
  - When the answer timeout passes
  - Then the page sends the same offer again, and a late answer still fits

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: tokens, peer documents, and settings
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: refuse with a fixed reason
- [ ] Logging policy: never a token or secret
