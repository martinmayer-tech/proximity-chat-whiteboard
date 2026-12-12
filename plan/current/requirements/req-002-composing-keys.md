---
title: "Requirement: REQ-002 - Composing keys"
summary: "Enter or Escape during an input method composition leaves the editor open."
status: "active"
version: "0.28.0"
---
# Requirement: REQ-002 - Composing keys

**Feature:** 0000046-editor-input-fixes
**Source:** US-002
**Priority:** must-have

## User Story

As a person who types with an input method, I want Enter to finish my word, not close the editor.

## Functional Requirements
- The editor's key handler ignores a key event with `isComposing` set or key code 229.

## Acceptance Criteria
- [ ] AC-1: A composing Enter leaves the editor open
  - Given an open editor with an input method composition under way
  - When the person presses Enter
  - Then the editor stays open
- [ ] AC-2: A composing Escape leaves the editor open
  - Given an open editor with an input method composition under way
  - When the person presses Escape
  - Then the editor stays open

## Non-Functional Requirements
- None.

## Dependencies
- None.

## Input Validation

- [ ] Input source: keyboard events in the page, and refusal reasons from `sync-server`
- [ ] Allowed character pattern: unchanged, the editor keeps its 2,000-character cap
- [ ] maximum length: unchanged
- [ ] Failure behaviour: an unknown refusal reason shows the default sentence and keeps the sign-in
- [ ] Logging policy: never log note text or tokens
