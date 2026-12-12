---
title: "Requirement: REQ-003 - Build settings"
summary: "Blank build settings give their defaults, and the image takes a sync URL."
status: "active"
version: "0.27.0"
---
# Requirement: REQ-003 - Build settings

**Feature:** 0000045-startup-settings
**Source:** US-003
**Priority:** must-have

## User Story

As an operator, I want blank build settings to mean their defaults, and the image to take a sync URL.

## Functional Requirements
- The page treats a blank `VITE_SYNC_URL` or `VITE_OIDC_CLIENT_ID` as unset.
- The `canvas-web` Dockerfile takes `VITE_SYNC_URL` as a build argument and passes it to the build.

## Acceptance Criteria
- [ ] AC-1: Blank build values give the defaults
  - Given a blank `VITE_SYNC_URL` and a blank `VITE_OIDC_CLIENT_ID`
  - When the page reads its settings on host `board.example`
  - Then the sync URL reads `ws://board.example:1234` and the client id reads `canvas-web`
- [ ] AC-2: The image takes a sync URL
  - Given the `canvas-web` Dockerfile
  - When a reader checks its build stage
  - Then it declares `ARG VITE_SYNC_URL` and sets it in the build environment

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
