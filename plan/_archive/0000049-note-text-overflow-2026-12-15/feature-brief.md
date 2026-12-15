---
title: "Feature Brief - 0000049-note-text-overflow"
summary: "Long note text stays inside its note."
---
# Feature Brief - Note text overflow

## Business Goal

Long note text spills over other content.

## Features

- US-001: As a person on a board, I want long note text kept inside its note, so that notes don't cover each other.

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

- A mask on each note's text that matches the note shape.

### Out of Scope

- An ellipsis or a scroll bar.
- Note resizing.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- Short note text draws as before

## Scenario Paths

- Happy path: A person types a long note. The text stops at the note's lower edge.
- Failure path: A short note shows all its text, as before.

## Acceptance Criteria

1. The board view clips each note's text to the note shape.
