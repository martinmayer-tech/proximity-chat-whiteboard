---
title: "Requirement: REQ-001 - Page tests"
summary: "Unit tests cover canvas-web sign-in and sync."
status: "active"
version: "0.70.0"
---
# Requirement: REQ-001 - Page tests

**Feature:** 0000087-unit-test-gaps
**Source:** US-001, AC-001
**Priority:** must-have

## User Story

As a maintainer, I want unit tests on sign-in, sync, and startup. Then a regression fails fast in CI.

## Functional Requirements
- Tests cover `authConfig`, `createUserManager`, the sign-in hook, and sign-out in `auth.ts`.
- Tests cover the remaining `sync.ts` paths: refused sign-in, pending notes after sync, and status hooks.

## Acceptance Criteria
- [ ] AC-1: Sign-in coverage
  - Given the `canvas-web` unit run
  - When it measures `auth.ts`
  - Then line coverage reaches at least 80%
- [ ] AC-2: Sync coverage
  - Given the `canvas-web` unit run
  - When it measures `sync.ts`
  - Then line coverage reaches at least 80%

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: OIDC settings and provider events
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: unchanged
- [ ] Logging policy: unchanged
