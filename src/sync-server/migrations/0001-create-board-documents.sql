-- Migration 0001: one stored board state per board name (ADR-0005).
CREATE TABLE IF NOT EXISTS board_documents (
  name text PRIMARY KEY,
  state bytea NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
