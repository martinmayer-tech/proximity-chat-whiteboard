---
title: "Requirement: REQ-003 - E2e context cleanup"
summary: "Each e2e test closes the browser contexts it opens, so a full run stays under the WebGL limit."
status: "active"
version: "0.6.0"
---
# Requirement: REQ-003 - E2e context cleanup

**Feature:** 0000006-positional-audio
**Source:** US-003
**Priority:** must-have

## User Story

As a maintainer, I want each e2e test to close its browser contexts, so that a full run stays under the WebGL limit.

## Functional Requirements
- A shared helper in `src/canvas-web/e2e/` opens board pages and records each new browser context.
- After each test, the helper closes every context the test opened.
- Every spec under `e2e/` and `e2e-auth/` opens pages through the helper, or closes its own contexts.

## Acceptance Criteria
- [ ] AC-1: Contexts close
  - Given a test that opens three board pages through the helper
  - When the test ends
  - Then the browser holds no context from that test
- [ ] AC-2: Full run passes
  - Given the full e2e suite on 2 workers
  - When it runs three times in a row
  - Then every run passes

## Non-Functional Requirements
- A worker holds at most 6 live browser contexts at any time.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: not applicable
- [ ] Logging policy: none
