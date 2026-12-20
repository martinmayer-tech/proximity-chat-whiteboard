-- Migration 0003: the old state of each board history reset (ADR-0077).
CREATE TABLE IF NOT EXISTS board_history_archive (
  id bigserial PRIMARY KEY,
  name text NOT NULL,
  state bytea NOT NULL,
  archived_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS board_history_archive_name ON board_history_archive (name, archived_at);
