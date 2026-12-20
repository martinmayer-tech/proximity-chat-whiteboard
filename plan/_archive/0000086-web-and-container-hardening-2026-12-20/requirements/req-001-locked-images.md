---
title: "Requirement: REQ-001 - Locked images"
summary: "Image builds need a sync URL, pin digests, and run unprivileged and read-only."
status: "active"
version: "0.69.0"
---
# Requirement: REQ-001 - Locked images

**Feature:** 0000086-web-and-container-hardening
**Source:** US-001, AC-001, AC-002, AC-003
**Priority:** must-have

## User Story

As an operator, I want images and builds locked down. Then a tag change or a missing setting can't weaken the site.

## Functional Requirements
- The web Dockerfile stops when `VITE_SYNC_URL` is empty. Compose passes `ws://localhost:1234` unless the host sets one.
- Each Dockerfile and compose image pins a digest, except Keycloak.
- The web image serves from `nginx-unprivileged`.
- Compose runs `canvas-web` and `sync-server` read-only, with `cap_drop: [ALL]`, `no-new-privileges`, and a `/tmp` tmpfs.

## Acceptance Criteria
- [ ] AC-1: Missing sync URL
  - Given an image build with no `VITE_SYNC_URL`
  - When the build runs
  - Then it stops with `set VITE_SYNC_URL`
- [ ] AC-2: Pinned and unprivileged
  - Given the Dockerfiles and compose file
  - When a test reads them
  - Then each image but Keycloak carries `@sha256:`, and the web image base runs as a user other than root
- [ ] AC-3: Locked containers
  - Given the compose stack in CI
  - When it starts
  - Then both app services pass their checks read-only, and the web container reports a user id other than 0

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: build arguments and image references
- [ ] Allowed character pattern: `@sha256:` followed by 64 hex digits
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the build stops
- [ ] Logging policy: the build names the missing setting, never a value
