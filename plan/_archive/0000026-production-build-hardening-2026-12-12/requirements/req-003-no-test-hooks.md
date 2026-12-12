---
title: "Requirement: REQ-003 - No test hooks"
summary: "Production builds hold no test hooks, and the dev server keeps them for the e2e suites."
status: "active"
version: "0.12.0"
---
# Requirement: REQ-003 - No test hooks

**Feature:** 0000026-production-build-hardening
**Source:** US-002
**Priority:** must-have

## User Story

As an operator, I want production builds free of test hooks, so that page scripts lose that back door.

## Functional Requirements
- `App.tsx` sets `window.__board` and `window.__voice` only when `import.meta.env.DEV` holds.

## Acceptance Criteria
- [ ] AC-1: Bundle
  - Given a production build of `canvas-web`
  - When a test reads every JavaScript file in it
  - Then no file holds `__board` or `__voice`
- [ ] AC-2: Built page
  - Given the built page with a board drawn
  - When a test reads `window`
  - Then `window.__board` and `window.__voice` are both undefined
- [ ] AC-3: Dev server
  - Given the dev server page with a board drawn
  - When a test reads `window`
  - Then both hooks exist

## Non-Functional Requirements
- NFR-001.

## Dependencies
- REQ-002 for the built page server.

## Input Validation

- [ ] Input source: none
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: not applicable
- [ ] Logging policy: none
