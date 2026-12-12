---
title: "Requirement: REQ-002 - Header case"
summary: "The routes accept the JSON media type and the bearer scheme in any letter case."
status: "active"
version: "0.20.0"
---
# Requirement: REQ-002 - Header case

**Feature:** 0000035-api-edge-fixes
**Source:** US-001
**Priority:** must-have

## User Story

As an agent, I want a clear JSON error for every wrong path or header form, so that I can tell success from failure.

## Functional Requirements
- `readJson` accepts `application/json` in any letter case, with or without parameters.
- `bearer` accepts the scheme `Bearer` in any letter case.

## Acceptance Criteria
- [ ] AC-1: Media type case
  - Given a write token
  - When it posts a note with `Content-Type: Application/JSON; charset=UTF-8`
  - Then it gets 201
- [ ] AC-2: Scheme case
  - Given a write token
  - When it lists notes with `Authorization: bearer {token}` and `BEARER {token}`
  - Then each gets 200
- [ ] AC-3: Wrong forms still refused
  - Given a write token
  - When it posts with `Content-Type: text/json`, and lists with `Authorization: Basic {token}`
  - Then they get 415 and 401

## Non-Functional Requirements
- REQ-001.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: the `Content-Type` and `Authorization` headers
- [ ] Allowed character pattern: `application/json` and `Bearer` in any case
- [ ] maximum length: as Node's HTTP parser allows
- [ ] Failure behaviour: 415 `unsupported-media-type` or 401 `unauthorised`
- [ ] Logging policy: never log the token
