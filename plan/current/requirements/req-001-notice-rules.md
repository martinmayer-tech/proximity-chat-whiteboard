---
title: "Requirement: REQ-001 - Notice rules"
summary: "A store keeps the refusal reason, and a pure function picks the banner text."
status: "active"
version: "0.14.0"
---
# Requirement: REQ-001 - Notice rules

**Feature:** 0000028-failure-messages
**Source:** US-001
**Priority:** must-have

## User Story

As a person on a board, I want to see when the server refuses me, so that I know others miss my changes.

## Functional Requirements
- `notices.ts` exports `createRefusal()`, `connectionNotice(status, refusal)`, and `startWithin(promise, ms, onLate)`.
- The store keeps the first refusal reason and tells each subscriber once per change.
- `connectionNotice` maps each known reason to a fixed sentence.

## Acceptance Criteria
- [ ] AC-1: Reason texts
  - Given each reason `origin-not-allowed`, `invalid-board-name`, `unauthorised`, `board-too-large`, and an unknown one
  - When `connectionNotice` runs with a connected socket
  - Then it returns kind `refused` with that reason's sentence, and the unknown reason gets the general sentence with no server text
- [ ] AC-2: Status
  - Given no refusal
  - When the socket is down, and then connected
  - Then it returns kind `offline` with "Disconnected, retrying", and then `null`
- [ ] AC-3: Store sources
  - Given a new store
  - When it gets a close with reason `going-away`, then an authentication failure, then a close with `board-too-large`
  - Then it ignores the first close, keeps the authentication reason, and tells subscribers once

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: refusal reasons from `sync-server`
- [ ] Allowed character pattern: any string. Only known reasons pick a specific sentence
- [ ] maximum length: not applicable. The page never shows the reason
- [ ] Failure behaviour: an unknown reason gets the general sentence
- [ ] Logging policy: `console.warn` logs the reason once
