# Migration proposal: create board_history_archive

**Component:** sync-server
**Kind:** additive
**Decision:** ADR-0077, decided by the human. ADR-0078, decided by the agent.

## Change

```sql
CREATE TABLE IF NOT EXISTS board_history_archive (
  id bigserial PRIMARY KEY,
  name text NOT NULL,
  state bytea NOT NULL,
  archived_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS board_history_archive_name ON board_history_archive (name, archived_at);
```

## Why

A history reset replaces the stored state of a board. The archive keeps the old state, so an operator can restore it.

## Destructive operations

None. The table is new. The reset writes `board_documents.state` through the existing store path, in one transaction with the archive row.

## Rollback

Drop the table. A rollback is destructive and needs human approval.
