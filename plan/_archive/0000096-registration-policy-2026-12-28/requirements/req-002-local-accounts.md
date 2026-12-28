---
title: "Requirement: REQ-002 - Local accounts"
summary: "Compose delivers mail to a local inbox and keeps accounts across container changes."
status: "active"
version: "0.77.0"
---
# Requirement: REQ-002 - Local accounts

**Feature:** 0000096-registration-policy
**Source:** US-002, AC-004, AC-005
**Priority:** must-have

## User Story

As a developer, I want the local stack to accept sign-ups and keep accounts. Then a restart locks nobody out of a board.

## Functional Requirements
- Compose runs a mail inbox on 127.0.0.1:8025. Only Keycloak reaches its SMTP port.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`, and `SMTP_STARTTLS` name another mail server.
- A named volume holds the Keycloak data.

## Acceptance Criteria
- [ ] AC-1: Inbox
  - Given the running stack
  - When Keycloak sends a mail
  - Then the mail shows in the local inbox
- [ ] AC-2: Kept accounts
  - Given an account in the running stack
  - When Compose recreates the Keycloak container
  - Then the account still exists with the same id
- [ ] AC-3: Locked inbox
  - Given the Compose file
  - When Compose reads it
  - Then the inbox has a pinned image, a read-only root, no capabilities, and a loopback port

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: operator environment variables
- [ ] Allowed character pattern: host name, port number, and email address
- [ ] maximum length: the limits of Keycloak
- [ ] Failure behaviour: Keycloak refuses to send, and registration shows its error
- [ ] Logging policy: no mail content in any log
