---
title: "Requirement: REQ-002 - CSP board"
summary: "The built page carries the policy and draws and syncs the board with no violation."
status: "active"
version: "0.12.0"
---
# Requirement: REQ-002 - CSP board

**Feature:** 0000026-production-build-hardening
**Source:** US-001
**Priority:** must-have

## User Story

As an operator, I want the page to load scripts and open connections only from known origins, so that injected code stays inert.

## Functional Requirements
- A Vite plugin with `apply: "build"` writes the policy into `index.html` as a meta tag.
- `main.tsx` imports `pixi.js/unsafe-eval`, so PixiJS needs no eval.
- `nginx.conf` sends `Content-Security-Policy: frame-ancestors 'none'` on every response.

## Acceptance Criteria
- [ ] AC-1: Board under the policy
  - Given the built page served by `vite preview`
  - When a person opens a board and adds a note
  - Then the page holds the policy meta tag, the note shows, and the page reports no violation
- [ ] AC-2: Sync under the policy
  - Given two built pages on one board
  - When one adds a note
  - Then the other shows it, and neither page reports a violation
- [ ] AC-3: Frame rule
  - Given `nginx.conf`
  - When it serves any path
  - Then it sends `frame-ancestors 'none'` with `always`

## Non-Functional Requirements
- NFR-001.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: none new. The page reads the same sync messages
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the browser blocks a source outside the policy and reports it
- [ ] Logging policy: the browser console reports each violation
