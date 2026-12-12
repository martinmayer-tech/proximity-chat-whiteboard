---
title: "Requirement: REQ-002 - Issuer settings"
summary: "The issuer must use http or https, and tokens pass with or without a trailing slash in the setting."
status: "active"
version: "0.27.0"
---
# Requirement: REQ-002 - Issuer settings

**Feature:** 0000045-startup-settings
**Source:** US-002
**Priority:** must-have

## User Story

As an operator, I want a bad issuer to stop startup, and a trailing slash to work.

## Functional Requirements
- `OIDC_ISSUER` and `OIDC_JWKS_URL` must use `http` or `https`.
- The settings drop a trailing slash from the issuer.
- The token check accepts `iss` with and without a trailing slash.

## Acceptance Criteria
- [ ] AC-1: An issuer without a scheme stops startup
  - Given `OIDC_ISSUER` set to `localhost:8080/realms/whiteboard`
  - When the settings load
  - Then they fail with a message that names `OIDC_ISSUER`
- [ ] AC-2: A trailing slash still lets tokens through
  - Given a token whose `iss` has no trailing slash, and a setting that ends in one
  - When the token check runs
  - Then the token passes

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: process environment at startup, and build environment for the page
- [ ] Allowed character pattern: as each setting's schema defines
- [ ] maximum length: as each setting's schema defines
- [ ] Failure behaviour: stop startup with exit code 1 and a message that names the setting
- [ ] Logging policy: never log secret settings
