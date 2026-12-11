---
title: "Requirement: REQ-004 - Live notes"
summary: "Add, edit, and move notes that a second browser sees within 500 ms."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-004 - Live notes

**Feature:** 0000001-shared-canvas-skeleton
**Source:** US-004
**Priority:** must-have

## User Story

As a person, I add, edit, and move notes that others see within 500 ms, so that we work on the same board.

## Functional Requirements
- Double-click on empty canvas creates a note at that world point through `board-model`.
- Double-click on a note opens a DOM text area over it. Enter without Shift or a blur commits the text.
- Dragging a note moves it. The move commits through `board-model` while the drag runs.
- An empty board shows the hint "Double-click to add a note".
- A change reaches a second browser within 500 ms at p95.

## Acceptance Criteria
- [ ] AC-1: Add and see
  - Given two browsers on `board:e2e`
  - When the first double-clicks the canvas and types "hello"
  - Then the second shows a note with text "hello"
- [ ] AC-2: Move and see
  - Given two browsers that show one note
  - When the first drags the note by (100, 0) pixels
  - Then the second shows the note 100 world units further right
- [ ] AC-3: First run
  - Given an empty board
  - When a person opens it
  - Then the page shows "Double-click to add a note"

## Dependencies
- REQ-001, REQ-002, REQ-003.
