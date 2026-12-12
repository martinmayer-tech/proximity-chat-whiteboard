---
title: "Requirement: REQ-003 - Split page board"
summary: "The split built page loads its library chunks, draws a note, and syncs it with no policy violation."
status: "active"
version: "0.15.0"
---
# Requirement: REQ-003 - Split page board

**Feature:** 0000029-bundle-split
**Source:** US-001
**Priority:** must-have

## User Story

As a person who opens a board, I want library chunks, so that a new release fetches only changed code.

## Functional Requirements
- The built page loads the `react`, `sync`, and `auth` chunks from its own origin.
- The board draws and syncs with the split chunks.

## Acceptance Criteria
- [ ] AC-1: Chunks load
  - Given the built page served by `vite preview`
  - When a board opens
  - Then the browser fetches one script each for `react`, `sync`, and `auth` from the page origin, each with status 200
- [ ] AC-2: Board works
  - Given two built pages on one board
  - When the first adds a note
  - Then the second shows it within 10 seconds, and neither page reports a policy violation

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: none new
- [ ] Allowed character pattern: not applicable
- [ ] maximum length: not applicable
- [ ] Failure behaviour: not applicable
- [ ] Logging policy: none
