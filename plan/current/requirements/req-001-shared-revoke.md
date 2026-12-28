---
title: "Requirement: REQ-001 - Shared revoke"
summary: "A revoke or a removal on one server closes the open connections on every server."
status: "active"
version: "0.82.0"
---
# Requirement: REQ-001 - Shared revoke

**Feature:** 0000088-multi-replica-revoke
**Source:** US-001, US-002, AC-001, AC-002, AC-003
**Priority:** must-have

## User Story

As a person, I want a revoke or a removal to hold on every server at once.

## Functional Requirements
- The revoke and the removal send a notice in the same transaction as the change.
- Each server closes the connections and event streams that the notice names.
- A bad notice changes nothing and leaves a log line.

## Acceptance Criteria
- [ ] AC-1: Revoke
  - Given an agent on server B with a socket and an event stream
  - When its owner revokes the token on server A
  - Then B closes both with 4401 `token-revoked` within 1 second
- [ ] AC-2: Removal
  - Given a member on server B with two boards open
  - When the owner removes them from one board on server A
  - Then B closes that board with 4403 `not-a-member`, and the other stays open
- [ ] AC-3: No change
  - Given a wrong id, or a second revoke
  - When the call runs
  - Then no notice goes out

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the revoke or remove call
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: a bad notice changes nothing
- [ ] Logging policy: unchanged
