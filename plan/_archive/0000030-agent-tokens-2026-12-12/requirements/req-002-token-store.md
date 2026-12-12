---
title: "Requirement: REQ-002 - Token store"
summary: "Migration 0002 creates agent_tokens, and a PostgreSQL store and a memory store keep token records."
status: "active"
version: "0.16.0"
---
# Requirement: REQ-002 - Token store

**Feature:** 0000030-agent-tokens
**Source:** US-002
**Priority:** must-have

## User Story

As a signed-in person, I want to list and revoke my tokens, so that I can stop an agent at once.

## Functional Requirements
- Migration `0002-create-agent-tokens.sql` creates the table from the migration proposal.
- `token-store.ts` exports the `AgentTokenStore` interface and `createMemoryTokenStore()`.
- `openBoardStore` returns a store whose `agentTokens` member keeps records in PostgreSQL.

## Acceptance Criteria
- [ ] AC-1: Records by owner
  - Given a store with two tokens for `ada` and one for `grace`
  - When the test lists the tokens of `ada`
  - Then it gets her two records, newest first, and none holds a token
- [ ] AC-2: Revoke by owner only
  - Given a token of `ada`
  - When `grace` revokes it, and then `ada` revokes it twice
  - Then the first and third calls return false, the second returns true, and the record shows `revokedAt`
- [ ] AC-3: Live count
  - Given `ada` with one live, one revoked, and one expired token
  - When the test counts her live tokens
  - Then the count is 1. The memory store and the PostgreSQL store give the same results for every criterion

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001 for the record type.

## Input Validation

- [ ] Input source: records built from a parsed request
- [ ] Allowed character pattern: as REQ-001
- [ ] maximum length: as REQ-001
- [ ] Failure behaviour: a database error rejects the call, and the route answers 500
- [ ] Logging policy: none in the store
