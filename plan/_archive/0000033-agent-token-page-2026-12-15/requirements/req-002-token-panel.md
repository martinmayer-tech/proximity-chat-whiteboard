---
title: "Requirement: REQ-002 - Token panel"
summary: "A token client and panel in `canvas-web` list, issue, and revoke tokens."
status: "active"
version: "0.51.0"
---
# Requirement: REQ-002 - Token panel

**Feature:** 0000033-agent-token-page
**Source:** US-002
**Priority:** must-have

## User Story

As a signed-in person, I want to issue and revoke agent tokens on the page, so that I need no other tool.

## Functional Requirements
- The token client calls the three token routes with the sign-in token.
- The panel shows a new token once with a copy button.
- The page allows the sync HTTP origin in `connect-src`.

## Acceptance Criteria
- [ ] AC-1: The client calls the routes
  - Given a sign-in token and a stand-in fetch
  - When the client lists, issues, and revokes
  - Then each call uses the right method, path, and bearer, and a refusal names its code
- [ ] AC-2: The page may reach the API
  - Given a sync URL
  - When the page builds its policy and API base
  - Then `connect-src` holds the HTTP origin, and the base uses HTTP

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: token name, boards, access, and days
- [ ] Allowed character pattern: zod on the server
- [ ] maximum length: the name and board limits
- [ ] Failure behaviour: none
- [ ] Logging policy: none
