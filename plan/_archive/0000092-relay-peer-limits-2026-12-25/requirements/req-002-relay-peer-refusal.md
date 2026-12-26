---
title: "Requirement: REQ-002 - Relay peer refusal"
summary: "The running CI relay refuses permissions for special-use peers and refuses TCP relay allocations."
status: "active"
version: "0.71.0"
---
# Requirement: REQ-002 - Relay peer refusal

**Feature:** 0000092-relay-peer-limits
**Source:** US-001, AC-004
**Priority:** must-have

## User Story

As an operator, I want proof that the running relay refuses private peers. Then a config typo can't leave the limits off.

## Functional Requirements
- A TURN client test allocates on the CI relay with short-lived credentials.
- It asks for permissions to private, shared, link-local, and container addresses.
- It asks for a TCP relay allocation over TCP.

## Acceptance Criteria
- [ ] AC-1: Denied peers
  - Given an allocation on the CI relay
  - When the client asks for a permission to 10.0.0.1, 100.64.0.1, 169.254.169.254, 172.17.0.1, 192.168.1.1, or 0.0.0.1
  - Then the relay answers 403 for each, and grants 127.0.0.1
- [ ] AC-2: No TCP relay
  - Given a TURN connection over TCP
  - When the client asks for a TCP relay allocation
  - Then the relay answers with an error

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: TURN replies from the CI relay
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the test fails after 10 seconds with no reply
- [ ] Logging policy: the test prints no credential
