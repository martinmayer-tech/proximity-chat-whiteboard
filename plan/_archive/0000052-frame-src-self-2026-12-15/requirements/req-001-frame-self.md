---
title: "Requirement: REQ-001 - Frame self"
summary: "`frame-src` lists `'self'` and the sign-in origin when sign-in is on."
status: "active"
version: "0.40.0"
---
# Requirement: REQ-001 - Frame self

**Feature:** 0000052-frame-src-self
**Source:** US-001
**Priority:** must-have

## User Story

As a signed-in person, I want silent renewal to finish, so that I stay signed in.

## Functional Requirements
- With sign-in on, `frame-src` is `'self'` and the sign-in origin.
- With sign-in off, `frame-src` is `'none'`.

## Acceptance Criteria
- [ ] AC-1: Sign-in allows own frames
  - Given a build with a sign-in authority
  - When the build writes the policy
  - Then `frame-src` holds `'self'` and the sign-in origin
- [ ] AC-2: No sign-in, no frames
  - Given a build with no sign-in authority
  - When the build writes the policy
  - Then `frame-src` is `'none'`

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none, build settings only
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
