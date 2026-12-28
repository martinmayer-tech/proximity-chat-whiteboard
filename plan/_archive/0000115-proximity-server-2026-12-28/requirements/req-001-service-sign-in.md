---
title: "Requirement: REQ-001 - Sign-in and apps"
summary: "The service admits only tokens for its audience, from a listed app and origin."
status: "active"
version: "0.84.0"
---
# Requirement: REQ-001 - Sign-in and apps

**Feature:** 0000115-proximity-server
**Source:** US-001, US-002, AC-001
**Priority:** must-have

## User Story

As an app owner, I want the service to know my app from its sign-in.

## Functional Requirements
- Startup stops at a bad setting or a bad list of apps, and names the field.
- Each route follows the contract, with its refusals.

## Acceptance Criteria
- [ ] AC-1: Audience
  - Given a token for another audience
  - When a client calls a route or joins
  - Then the service answers 401 or closes with 4401
- [ ] AC-2: App and origin
  - Given a token of an unlisted app, or a page on an unlisted origin
  - When it calls or joins
  - Then the service answers 403 or closes with 4403

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: tokens, headers, bodies, and frames
- [ ] Allowed character pattern: the patterns of the contract
- [ ] maximum length: 16 KiB for a body or a frame, 8 KiB for a token
- [ ] Failure behaviour: a refusal with a code
- [ ] Logging policy: ids and codes only
