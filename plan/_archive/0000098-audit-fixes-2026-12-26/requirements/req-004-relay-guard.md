---
title: "Requirement: REQ-004 - Relay guard"
summary: "The relay command carries denied peer ranges."
status: "active"
version: "0.74.0"
---
# Requirement: REQ-004 - Relay guard

**Feature:** 0000098-audit-fixes
**Source:** US-004, AC-009
**Priority:** must-have

## User Story

As an operator, I want the relay to refuse private addresses. Then a stranger cannot reach my network.

## Functional Requirements
- The relay limits file carries denied peer ranges (ADR-0089).
- `--allowed-peer-ip` opens one address.

## Acceptance Criteria
- [ ] AC-1: Private peers
  - Given the Compose relay with default settings
  - When it starts
  - Then its command denies private, link-local, and shared ranges

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: tokens, peer documents, and settings
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: refuse with a fixed reason
- [ ] Logging policy: never a token or secret
