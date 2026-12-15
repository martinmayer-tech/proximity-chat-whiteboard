---
title: "Requirement: REQ-002 - Text zoom resolution"
summary: "Note text resolution follows the zoom up to a cap."
status: "active"
version: "0.50.0"
---
# Requirement: REQ-002 - Text zoom resolution

**Feature:** 0000050-pixel-ratio-and-text-zoom
**Source:** US-002
**Priority:** must-have

## User Story

As a person zoomed far in, I want sharp note text, so that I can read it.

## Functional Requirements
- `textResolution` gives the ratio times the zoom, rounded up to a power of two.
- It stays between the ratio and 8.

## Acceptance Criteria
- [ ] AC-1: Text sharpens with zoom
  - Given a pixel ratio of 1 and a zoom of 3
  - When the board picks the text resolution
  - Then the resolution is 4
- [ ] AC-2: The resolution has bounds
  - Given a zoom below 1 or a zoom of 50
  - When the board picks the text resolution
  - Then it stays between the ratio and 8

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
