---
title: "Requirement: REQ-001 - Cross-browser projects"
summary: "Firefox and WebKit projects run the voice and sign-in specs in CI."
status: "active"
version: "0.54.0"
---
# Requirement: REQ-001 - Cross-browser projects

**Feature:** 0000068-cross-browser-suites
**Source:** US-001
**Priority:** must-have

## User Story

As a person on Firefox or Safari, I want voice and sign-in tested in my engine, so that they work for me.

## Functional Requirements
- `PW_CROSS=1` adds Firefox and WebKit projects to both configs, with a fake microphone.
- A `cross-browser` CI job runs those projects with Keycloak.

## Acceptance Criteria
- [ ] AC-1: Both configs carry the projects
  - Given `PW_CROSS=1`
  - When Playwright loads each config
  - Then it holds Firefox and WebKit projects that match the voice and sign-in specs
- [ ] AC-2: CI runs them
  - Given the CI workflow
  - When a pull request runs CI
  - Then a `cross-browser` job runs both configs in Firefox and WebKit

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none, test config
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
