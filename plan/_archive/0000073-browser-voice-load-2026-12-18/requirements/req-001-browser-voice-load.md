---
title: "Requirement: REQ-001 - Browser voice load"
summary: "8 real Chromium pages hold voice at once within the link cap."
status: "active"
version: "0.58.0"
---
# Requirement: REQ-001 - Browser voice load

**Feature:** 0000073-browser-voice-load
**Source:** US-001, AC-001, AC-002
**Priority:** must-have

## User Story

As a person in a busy voice group, I want every nearby voice to stay connected, so that the group can talk.

## Functional Requirements
- The spec opens 8 pages on one board, 60 world units apart, and joins voice on each.
- It reads `__voice.peers()` on each page every 2 seconds.

## Acceptance Criteria
- [ ] AC-1: A full group holds
  - Given 8 pages in range under the default cap of 8
  - When every page joins voice
  - Then each page holds 7 connected links within 60 seconds, and over the next 20 seconds every link stays connected and its received bytes grow
- [ ] AC-2: The cap holds
  - Given 8 pages in range with a cap of 4
  - When every page joins voice
  - Then each page holds 1 to 4 links, each at both ends, connected, with received bytes that grow

## Non-Functional Requirements
- NFR-001: each case ends within 120 seconds.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
