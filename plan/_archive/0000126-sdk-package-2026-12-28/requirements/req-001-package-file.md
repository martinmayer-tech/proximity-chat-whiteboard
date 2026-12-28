---
title: "Requirement: REQ-001 - Package file"
summary: "One command writes a package that any repository can install."
status: "active"
version: "0.88.0"
---
# Requirement: REQ-001 - Package file

**Feature:** 0000126-sdk-package
**Source:** US-001, AC-001, AC-002, AC-003
**Priority:** must-have

## User Story

As a developer of another app, I want to install the SDK as one file.

## Functional Requirements
- `pnpm --filter proximity-client run package` writes the file.
- CI installs it in a project outside the workspace.

## Acceptance Criteria
- [ ] AC-1: One file
  - Given the workspace
  - When the command runs
  - Then a package file holds JavaScript, types, and the model
- [ ] AC-2: Outside project
  - Given a new project with strict types
  - When it installs the file
  - Then its types pass and it builds
- [ ] AC-3: Late audio
  - Given a built page
  - When nobody joins voice
  - Then it loads no LiveKit code

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: none
- [ ] Allowed character pattern: none
- [ ] maximum length: none
- [ ] Failure behaviour: none
- [ ] Logging policy: none
