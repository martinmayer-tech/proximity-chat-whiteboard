# Migration proposal: create board_documents

**Component:** sync-server
**Kind:** additive
**Decision:** ADR-0005, decided by the agent

## Change

```sql
CREATE TABLE IF NOT EXISTS schema_migrations (
  id text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS board_documents (
  name text PRIMARY KEY,
  state bytea NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
```

## Why

Boards must survive a `sync-server` restart.

## Destructive operations

None. The change drops, renames, and rewrites nothing.

## Rollback

Drop both tables. A rollback is destructive and needs human approval.
