---
title: "Data Contract: sync-server"
summary: "Defines the precise schema and relationships of data owned by this component."
status: "active"
version: "0.2.0"
---
# Data Contract - sync-server

**Component:** sync-server
**Feature:** 0000002-board-persistence
**Owner:** sync-server
**Schema Version:** 0.2.0

> This is the authoritative schema definition for this component's data. `board-model` defines the shape in code.

## Tables

Each board is one Yjs document. PostgreSQL stores its encoded state in `board_documents` (ADR-0005).

### Table `board_documents`

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| name | text | no | none | primary key, a board name `board:{id}` |
| state | bytea | no | none | a Yjs update that holds the whole board |
| updated_at | timestamptz | no | `now()` | set on each store |

**Indexes:**
- Primary key on `name`.

### Table `schema_migrations`

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| id | text | no | none | primary key, a four-digit migration id |
| applied_at | timestamptz | no | `now()` | none |

### Yjs root `notes` (`Y.Map<Y.Map>`)

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| key | string | no | random id | 1 to 64 characters of `[A-Za-z0-9_-]` |
| x | number | no | none | finite |
| y | number | no | none | finite |
| w | number | no | 200 | finite, 40 to 2000 |
| h | number | no | 120 | finite, 40 to 2000 |
| text | Y.Text | no | empty | at most 2,000 characters |
| colour | string | no | `#ffe58a` | matches `^#[0-9a-f]{6}$` |

**Indexes:**
- The map key is the note id.

**Relationships:**
- None.

## Invariants

- Only `board-model` functions write the `notes` root.
- A reader skips a note that breaks a constraint.
- A reader cuts merged text to 2,000 characters.
- A note id is unique. `createNote` refuses an id that exists.
- Only `sync-server` writes `board_documents`, through the Hocuspocus database extension.
- A store replaces the whole state of one board. It waits at most 10 s after an edit.

## Migration History

| ID | Version | Description | Status | Destructive |
|----|---------|------------|--------|------------|
| M-001 | 0.1.0 | Initial `notes` root | applied | no |
| M-002 | 0.2.0 | Create `board_documents` and `schema_migrations` (migration `0001`) | applied | no |
