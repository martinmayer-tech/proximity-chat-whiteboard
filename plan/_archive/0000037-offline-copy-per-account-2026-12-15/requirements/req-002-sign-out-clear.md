---
title: "Requirement: REQ-002 - Sign-out clear"
summary: "Sign-out deletes the account's copies and copies from earlier versions, then redirects."
status: "active"
version: "0.39.0"
---
# Requirement: REQ-002 - Sign-out clear

**Feature:** 0000037-offline-copy-per-account
**Source:** US-002
**Priority:** must-have

## User Story

As a person on a shared browser, I want sign-out to delete my offline copies, so that the next person can't read them.

## Functional Requirements
- `clearOfflineCopies` deletes each database named for the subject, and each name without the `offline:` prefix.
- It keeps other accounts' copies.
- Sign-out waits for the clear before the redirect.

## Acceptance Criteria
- [ ] AC-1: Sign-out deletes own and old copies
  - Given copies for subjects `a` and `b` and an old copy named `team`
  - When `a` signs out
  - Then the copies of `a` and the old copy are gone, and the copy of `b` stays
- [ ] AC-2: No database list still clears
  - Given a browser with no `indexedDB.databases`
  - When `a` signs out on board `team`
  - Then the copy of `a` for `team` is gone

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the OIDC subject claim
- [ ] Allowed character pattern: any string, URI-encoded in the name
- [ ] maximum length: none
- [ ] Failure behaviour: encode it, never reject it
- [ ] Logging policy: none
