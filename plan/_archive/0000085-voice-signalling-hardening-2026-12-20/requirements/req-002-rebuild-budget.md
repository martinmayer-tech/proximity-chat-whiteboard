---
title: "Requirement: REQ-002 - Rebuild budget"
summary: "A peer link rebuilds at most 3 times in 60 s."
status: "active"
version: "0.68.0"
---
# Requirement: REQ-002 - Rebuild budget

**Feature:** 0000085-voice-signalling-hardening
**Source:** US-001, AC-003
**Priority:** must-have

## User Story

As a person in voice, I want my page to shrug off bad signals. Then one peer can't slow my board.

## Functional Requirements
- `VoiceMesh` records each rebuild per peer.
- `syncPeers` skips a peer with 3 rebuilds in the last 60 s, and syncs again once the window passes.

## Acceptance Criteria
- [ ] AC-1: Flapping link
  - Given a peer link that fails 4 times in a row
  - When the page syncs after each failure
  - Then it opens 3 rebuilt links, and no fourth until 60 s pass
- [ ] AC-2: Window passes
  - Given a peer over budget
  - When 60 s pass
  - Then the page opens a fresh link without another awareness change

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: link state changes
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: 3 rebuilds per 60 s per peer
- [ ] Failure behaviour: wait for the window
- [ ] Logging policy: none
