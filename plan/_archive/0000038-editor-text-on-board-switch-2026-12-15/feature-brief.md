---
title: "Feature Brief - 0000038-editor-text-on-board-switch"
summary: "A board switch commits the open editor's text before the page leaves the board."
---
# Feature Brief - Editor text on board switch

## Business Goal

A person loses typed note text when they switch boards.

## Features

- US-001: As a person editing a note, I want my text kept when I switch boards, so that no typing goes missing.

## Target Architecture

### Components

`canvas-web`.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- A flush step that `createSync` runs before it destroys the document.
- The board view commits the open editor in that step.

### Out of Scope

- Text typed while the page closes.
- Undo.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- A board switch with no open editor writes nothing

## Scenario Paths

- Happy path: A person types in a note and switches boards. The other people on the old board see the typed text.
- Failure path: No editor is open. The switch writes nothing.

## Acceptance Criteria

1. A board switch commits the open editor's text before the document closes.
