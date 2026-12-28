---
title: "Requirement: REQ-002 - Protected main"
summary: "A ruleset file and written steps let the human protect main and turn on GitHub's own scanning."
status: "active"
version: "0.80.0"
---
# Requirement: REQ-002 - Protected main

**Feature:** 0000097-repo-safeguards
**Source:** US-003, AC-004, AC-005
**Priority:** must-have

## User Story

As the repository owner, I want a ready ruleset and clear steps. Then I can protect `main` in minutes.

## Functional Requirements
- The ruleset blocks deletes, forced pushes, and direct pushes, and allows squash merges only.
- It requires each job that runs on every pull request.
- A README beside it lists the steps for the ruleset and the three other settings.

## Acceptance Criteria
- [ ] AC-1: Rules
  - Given the ruleset file
  - When GitHub reads it
  - Then it holds the rules above and no bypass
- [ ] AC-2: Real checks
  - Given the workflows
  - When a test compares them with the ruleset
  - Then both hold the same job names
- [ ] AC-3: Steps
  - Given the README
  - When the human follows it
  - Then each setting has a page and a name

## Non-Functional Requirements
- None.

## Dependencies
- REQ-001.

## Input Validation

- [ ] Input source: the human's own settings page
- [ ] Allowed character pattern: unchanged
- [ ] maximum length: unchanged
- [ ] Failure behaviour: GitHub refuses a file it can't read
- [ ] Logging policy: none
