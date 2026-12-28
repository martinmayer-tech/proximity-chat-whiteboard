---
title: "Requirement: REQ-001 - Owner limits"
summary: "All agent tokens of one person share a call cap and a budget of board bytes."
status: "active"
version: "0.79.0"
---
# Requirement: REQ-001 - Owner limits

**Feature:** 0000089-owner-edit-rate-cap
**Source:** US-001, US-002, AC-001, AC-002, AC-003, AC-004, AC-005
**Priority:** must-have

## User Story

As a person on a busy server, I want one person's agents to have a limit together. Then their tokens can't slow my board.

## Functional Requirements
- The tokens of one owner share 60 calls a second on the agent board routes and stream upgrades.
- The note routes also share 8 MiB of handled board data a second per owner. A call that starts within the budget may pass it once.
- A call past either limit gets 429 `too-many-requests`.

## Acceptance Criteria
- [ ] AC-1: Shared calls
  - Given one owner with 4 tokens
  - When the tokens make 80 calls in one second
  - Then 60 calls pass and 20 get 429
- [ ] AC-2: Shared bytes
  - Given one owner and a board of 3 MiB
  - When several tokens edit it in one second
  - Then 3 edits land, the next gets 429, and the board holds only the 3 edits
- [ ] AC-3: Other people
  - Given an owner past both limits
  - When another owner's token edits a board
  - Then the edit lands

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the agent token, which names its owner
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: 429 `too-many-requests`, with no change to the board
- [ ] Logging policy: unchanged
