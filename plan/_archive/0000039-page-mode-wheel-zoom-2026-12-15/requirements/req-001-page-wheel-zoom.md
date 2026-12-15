---
title: "Requirement: REQ-001 - Page wheel zoom"
summary: "Page-mode wheel deltas scale by the view height."
status: "active"
version: "0.48.0"
---
# Requirement: REQ-001 - Page wheel zoom

**Feature:** 0000039-page-mode-wheel-zoom
**Source:** US-001
**Priority:** must-have

## User Story

As a person with a page-mode wheel, I want the wheel to zoom the board, so that I can zoom at all.

## Functional Requirements
- `wheelSteps` scales a page-mode delta by the view height.
- Pixel and line deltas keep their scale.

## Acceptance Criteria
- [ ] AC-1: A page delta zooms a full step
  - Given a page-mode wheel delta of one page
  - When the board reads the wheel
  - Then it zooms by at least one full step
- [ ] AC-2: Other modes stay the same
  - Given pixel and line wheel deltas
  - When the board reads the wheel
  - Then the steps match the old rule

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none, local pointer events
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
