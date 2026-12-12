---
title: "Requirement: REQ-001 - Refusal sign-out"
summary: "Only the unauthorised refusal signs the person out."
status: "active"
version: "0.28.0"
---
# Requirement: REQ-001 - Refusal sign-out

**Feature:** 0000046-editor-input-fixes
**Source:** US-001
**Priority:** must-have

## User Story

As a signed-in person, I want a refusal that isn't about my sign-in to keep me signed in.

## Functional Requirements
- `signsOut(reason)` in `notices.ts` is true only for `unauthorised`.
- `createSync` calls `onRefused` only when `signsOut` is true.

## Acceptance Criteria
- [ ] AC-1: A sign-in refusal signs the person out
  - Given a board connection with a sign-in
  - When `sync-server` refuses with `unauthorised`
  - Then `onRefused` runs once
- [ ] AC-2: Other refusals keep the sign-in
  - Given a board connection with a sign-in
  - When `sync-server` refuses with `origin-not-allowed`, `invalid-board-name`, or an unknown reason
  - Then `onRefused` doesn't run, and the refusal still shows

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: keyboard events in the page, and refusal reasons from `sync-server`
- [ ] Allowed character pattern: unchanged, the editor keeps its 2,000-character cap
- [ ] maximum length: unchanged
- [ ] Failure behaviour: an unknown refusal reason shows the default sentence and keeps the sign-in
- [ ] Logging policy: never log note text or tokens
