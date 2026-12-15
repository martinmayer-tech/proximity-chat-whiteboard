---
title: "Requirement: REQ-004 - Spec 415"
summary: "The note writes list 415 in `openapi.yaml`."
status: "active"
version: "0.44.0"
---
# Requirement: REQ-004 - Spec 415

**Feature:** 0000048-http-edge-answers
**Source:** US-004
**Priority:** must-have

## User Story

As an agent author, I want the spec to list every answer, so that my client handles each one.

## Functional Requirements
- `createNote` and `updateNote` list 415.

## Acceptance Criteria
- [ ] AC-1: Note writes list 415
  - Given `openapi.yaml`
  - When a reader looks at `createNote` and `updateNote`
  - Then each lists 415
- [ ] AC-2: A wrong media type answers 415
  - Given a running server
  - When an agent posts a note as `text/plain`
  - Then it gets 415

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: the request line and upgrade path
- [ ] Allowed character pattern: a path under `/api/v1`
- [ ] maximum length: none
- [ ] Failure behaviour: answer the documented JSON error
- [ ] Logging policy: none
