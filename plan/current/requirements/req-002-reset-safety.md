---
title: "Requirement: REQ-002 - Reset safety"
summary: "A failed reset stores the live document."
status: "active"
version: "0.71.0"
---
# Requirement: REQ-002 - Reset safety

**Feature:** 0000091-audit-fixes
**Source:** US-002, AC-004, AC-005, AC-006
**Priority:** must-have

## User Story

As a person on a board, I want each edit kept when the server tidies history. Then no work goes missing.

## Functional Requirements
- A failed reset stores the live document.
- Event streams respect a reset in progress.
- A joined agent socket gets a second token check.
- A board under the size floor skips the rebuild.
- A second stop signal waits for the first stop.

## Acceptance Criteria
- [ ] AC-1: Failed reset
  - Given a board with fresh edits
  - When its history reset fails
  - Then the store receives the live document
- [ ] AC-2: Stream in reset
  - Given a board that resets
  - When an agent opens an event stream
  - Then the server refuses it and the board can unload
- [ ] AC-3: Revoke race
  - Given an agent token revoked while its socket joins
  - When the socket joins the board
  - Then the server closes it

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
