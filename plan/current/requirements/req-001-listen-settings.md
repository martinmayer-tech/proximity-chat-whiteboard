---
title: "Requirement: REQ-001 - Listen settings"
summary: "Blank PORT and HOST give their defaults, and a port that isn't a number stops startup."
status: "active"
version: "0.27.0"
---
# Requirement: REQ-001 - Listen settings

**Feature:** 0000045-startup-settings
**Source:** US-001
**Priority:** must-have

## User Story

As an operator, I want blank `PORT` and `HOST` to mean their defaults, so that the server never opens wider than I set.

## Functional Requirements
- `readSettings(env)` treats a blank value as unset for every setting.
- `PORT` must be a whole number from 0 to 65535. Port 0 asks for a free port, which the tests use.

## Acceptance Criteria
- [ ] AC-1: Blank values give the defaults
  - Given `PORT` and `HOST` set to empty strings
  - When the settings load
  - Then the port reads 1234 and the host reads 127.0.0.1
- [ ] AC-2: A port that isn't a number stops startup
  - Given `PORT` set to `abc`
  - When the settings load
  - Then they fail with a message that names `PORT`

## Non-Functional Requirements
- No blank setting widens what the server listens on.

## Dependencies
- None.

## Input Validation

- [ ] Input source: process environment at startup, and build environment for the page
- [ ] Allowed character pattern: as each setting's schema defines
- [ ] maximum length: as each setting's schema defines
- [ ] Failure behaviour: stop startup with exit code 1 and a message that names the setting
- [ ] Logging policy: never log secret settings
