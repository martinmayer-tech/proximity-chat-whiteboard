---
title: "Requirement: REQ-001 - Visible name"
summary: "The token request refuses names with control, format, surrogate, or separator characters."
status: "active"
version: "0.42.0"
---
# Requirement: REQ-001 - Visible name

**Feature:** 0000047-token-name-format-chars
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a board, I want agent names to show as written, so that no agent can pose as someone else.

## Functional Requirements
- The name pattern refuses `\p{Cc}`, `\p{Cf}`, `\p{Cs}`, `\p{Zl}`, and `\p{Zp}`.

## Acceptance Criteria
- [ ] AC-1: Hidden characters fail
  - Given names with a right-to-left override, a zero-width space, a lone surrogate, and a line separator
  - When a person asks for a token
  - Then each request fails the check
- [ ] AC-2: Visible names pass
  - Given the names `Build bot`, `Рабочий бот`, and `Bot 🤖`
  - When a person asks for a token
  - Then each request passes the check

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the token request name
- [ ] Allowed character pattern: no Cc, Cf, Cs, Zl, or Zp characters
- [ ] maximum length: 64 characters
- [ ] Failure behaviour: answer 400
- [ ] Logging policy: none
