---
title: "Data Contract: sync-server"
summary: "Defines the precise schema and relationships of data owned by this component."
status: "active"
version: "0.3.0"
---
# Data Contract - sync-server

**Component:** sync-server
**Feature:** 0000002-board-persistence
**Owner:** sync-server
**Schema Version:** 0.3.0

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

### Table `board_history_archive`

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| id | bigserial | no | sequence | primary key |
| name | text | no | none | a board name `board:{id}` |
| state | bytea | no | none | the stored state that a history reset replaced |
| archived_at | timestamptz | no | `now()` | set on insert |

**Indexes:**
- Primary key on `id`.
- `board_history_archive_name` on `(name, archived_at)`.

A history reset writes the archive row and the new `board_documents` state in one transaction (ADR-0077, ADR-0078). An operator restores a board by copying an archived state back by SQL. No retention runs, so the table grows by one row per reset.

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

### Table `agent_tokens`

One record per agent token (ADR-0022). The table never holds a token.

| Column | Type | Nullable | Default | Constraints |
|--------|------|----------|---------|------------|
| id | uuid | no | none | primary key, the token's `jti` |
| owner_id | text | no | none | the Keycloak subject of the person who issued it |
| name | text | no | none | 1 to 64 printable characters |
| boards | text[] | no | none | 1 to 20 unique ids matching `^[a-z0-9-]{1,64}$` |
| access | text | no | none | `read` or `write` |
| created_at | timestamptz | no | `now()` | none |
| expires_at | timestamptz | no | none | at most 90 days after `created_at` |
| revoked_at | timestamptz | yes | none | set once by a revoke |

**Indexes:**
- Primary key on `id`.
- `agent_tokens_owner_id` on `owner_id`.

## Invariants

- Only `board-model` functions write the `notes` root.
- A reader skips a note that breaks a constraint.
- A reader cuts merged text to 2,000 characters.
- A note id is unique. `createNote` refuses an id that exists.
- Only `sync-server` writes `board_documents`, through the Hocuspocus database extension.
- A store replaces the whole state of one board. It waits at most 10 s after an edit.
- Only the token routes write `agent_tokens`. A revoke sets `revoked_at` once and never clears it.

## Migration History

| ID | Version | Description | Status | Destructive |
|----|---------|------------|--------|------------|
| M-001 | 0.1.0 | Initial `notes` root | applied | no |
| M-002 | 0.2.0 | Create `board_documents` and `schema_migrations` (migration `0001`) | applied | no |
| M-003 | 0.3.0 | Create `agent_tokens` (migration `0002`) | applied | no |
| M-004 | 0.4.0 | Create `board_history_archive` (migration `0003`) | applied | no |
