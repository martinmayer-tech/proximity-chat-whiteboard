---
title: "Requirement: REQ-001 - Chunk groups"
summary: "The build splits React, the sync libraries, and the sign-in library into named chunks, none over 500 kB."
status: "active"
version: "0.15.0"
---
# Requirement: REQ-001 - Chunk groups

**Feature:** 0000029-bundle-split
**Source:** US-001, US-002
**Priority:** must-have

## User Story

As a person who opens a board, I want library chunks, so that a new release fetches only changed code.

## Functional Requirements
- `vite.config.ts` sets Rolldown `codeSplitting` groups named `react`, `sync`, and `auth`.
- `bundle-report.ts` exports `CHUNK_LIMIT_BYTES` (500 000) and `oversizeChunks(chunks, limit)`.
- `oversizeChunks` returns the name of each chunk whose size passes the limit.

## Acceptance Criteria
- [ ] AC-1: Size rule
  - Given chunks of 499 999, 500 000, and 500 001 bytes
  - When `oversizeChunks` runs with the default limit
  - Then it returns only the 500 001 byte chunk
- [ ] AC-2: Named chunks
  - Given a production build
  - When the test lists its JavaScript files
  - Then it finds one chunk each for `react`, `sync`, and `auth`
- [ ] AC-3: No large chunk
  - Given the same build
  - When `oversizeChunks` checks every JavaScript file
  - Then it returns an empty list

## Non-Functional Requirements
- NFR-001: no JavaScript chunk passes 500 kB before compression.

## Dependencies
- None.

## Input Validation

- [ ] Input source: build output files on disk
- [ ] Allowed character pattern: not applicable. The rule reads file names and sizes only
- [ ] maximum length: not applicable
- [ ] Failure behaviour: the test fails and names each large chunk
- [ ] Logging policy: none
