---
title: "Feature Brief - 0000061-note-edit-limits"
summary: "Note edits stay within their limits without losing a person's change, and opening a long note costs one walk."
---
# Feature Brief - Note edit limits

## Business Goal

Five gaps in the note text rules lose edits, duplicate text, keep embeds, or stall the page.

## Features

- US-001: As a person on a board, I want to fix a merged note past 2,000 characters, so that my edit isn't lost.
- US-002: As a person on a board, I want a long note to open at once, so that the page doesn't stall.
- US-003: As a caller of `beginTextEdit`, I want a second commit to do nothing, so that text never doubles.
- US-004: As an agent, I want a write of the same text to drop an embed, so that the note matches ADR-0033.
- US-005: As a person on a board, I want opening a note to keep its line ends, so that a look changes nothing.

## Target Architecture

### Components

`board-model`.

### Data Ownership

No change.

### Integration Points

None new.

## Stack

Unchanged.

## Scope Boundaries

### In Scope

- Edits that don't grow a merged note past its length.
- One walk over the text when an edit begins.
- A single commit per `TextEdit`.
- An embed repair when the visible text matches.
- Line end mapping in `commit`.

### Out of Scope

- A page message for an edit over the limit.
- Rich text.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- `beginTextEdit` on 64,000 items takes under 500 ms

## Scenario Paths

- Happy path: A person fixes a typo in a merged note of 2,100 characters. The fix lands.
- Failure path: A person adds text to a merged note past its length. The commit refuses, as before.

## Acceptance Criteria

1. An edit that doesn't grow a merged note past its length lands. Growth past it still throws.
2. `beginTextEdit` on 64,000 items takes under 500 ms.
3. A second `commit` on one `TextEdit` returns false and writes nothing.
4. `setNoteText` with the same visible text drops an embed.
5. `commit` treats CR and CRLF as LF, so an unchanged text writes nothing, and an edit keeps the other line ends.
