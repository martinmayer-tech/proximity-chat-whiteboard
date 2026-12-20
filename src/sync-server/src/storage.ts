import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import pg from "pg";
import type { Logger } from "pino";
import type { AgentAccess, AgentTokenRecord } from "./agent-tokens.ts";
import type { AgentTokenStore } from "./token-store.ts";

const MIGRATIONS_DIR = fileURLToPath(new URL("../migrations/", import.meta.url));
const MIGRATION_FILE = /^(\d{4})-[a-z0-9-]+\.sql$/;
// Any fixed key works. It must stay the same across releases.
const MIGRATION_LOCK_KEY = 7_340_021;

/** The PostgreSQL store for board state and agent token records. `sync-server` owns every table. */
export interface BoardStore {
  fetch(name: string): Promise<Uint8Array | null>;
  store(name: string, state: Uint8Array): Promise<void>;
  /** Archives `oldState` and stores `newState` in one transaction (ADR-0078). Optional for stores that predate resets. */
  reset?(name: string, oldState: Uint8Array, newState: Uint8Array): Promise<void>;
  agentTokens: AgentTokenStore;
  close(): Promise<void>;
}

interface TokenRow {
  id: string;
  owner_id: string;
  name: string;
  boards: string[];
  access: AgentAccess;
  created_at: Date;
  expires_at: Date;
  revoked_at: Date | null;
}

const TOKEN_COLUMNS = "id, owner_id, name, boards, access, created_at, expires_at, revoked_at";

function tokenRecord(row: TokenRow): AgentTokenRecord {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    boards: row.boards,
    access: row.access,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
  };
}

function postgresTokenStore(pool: pg.Pool): AgentTokenStore {
  return {
    async create(record) {
      await pool.query(
        `INSERT INTO agent_tokens (${TOKEN_COLUMNS}) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [record.id, record.ownerId, record.name, record.boards, record.access, record.createdAt, record.expiresAt, record.revokedAt],
      );
    },
    async createUnderCap(record, max) {
      // The owner lock lasts until the transaction ends, so parallel issues count one at a time.
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [record.ownerId]);
        const live = await client.query<{ count: string }>(
          "SELECT count(*) FROM agent_tokens WHERE owner_id = $1 AND revoked_at IS NULL AND expires_at > $2",
          [record.ownerId, record.createdAt],
        );
        if (Number(live.rows[0]?.count ?? 0) >= max) {
          await client.query("ROLLBACK");
          return false;
        }
        await client.query(
          `INSERT INTO agent_tokens (${TOKEN_COLUMNS}) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [record.id, record.ownerId, record.name, record.boards, record.access, record.createdAt, record.expiresAt, record.revokedAt],
        );
        await client.query("COMMIT");
        return true;
      } catch (err) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw err;
      } finally {
        client.release();
      }
    },
    async list(ownerId) {
      const result = await pool.query<TokenRow>(
        `SELECT ${TOKEN_COLUMNS} FROM agent_tokens WHERE owner_id = $1 ORDER BY created_at DESC`,
        [ownerId],
      );
      return result.rows.map(tokenRecord);
    },
    async get(id) {
      const result = await pool.query<TokenRow>(`SELECT ${TOKEN_COLUMNS} FROM agent_tokens WHERE id = $1`, [id]);
      const row = result.rows[0];
      return row ? tokenRecord(row) : null;
    },
    async revoke(ownerId, id, now = new Date()) {
      const result = await pool.query(
        "UPDATE agent_tokens SET revoked_at = $3 WHERE id = $1 AND owner_id = $2 AND revoked_at IS NULL",
        [id, ownerId, now],
      );
      return result.rowCount === 1;
    },
    async countLive(ownerId, now = new Date()) {
      const result = await pool.query<{ count: string }>(
        "SELECT count(*) FROM agent_tokens WHERE owner_id = $1 AND revoked_at IS NULL AND expires_at > $2",
        [ownerId, now],
      );
      return Number(result.rows[0]?.count ?? 0);
    },
  };
}

async function migrate(pool: pg.Pool, logger: Logger): Promise<void> {
  const files = (await readdir(MIGRATIONS_DIR)).filter((file) => MIGRATION_FILE.test(file)).sort();
  const client = await pool.connect();
  try {
    await client.query("SELECT pg_advisory_lock($1)", [MIGRATION_LOCK_KEY]);
    await client.query(
      "CREATE TABLE IF NOT EXISTS schema_migrations (id text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
    );
    const done = new Set((await client.query<{ id: string }>("SELECT id FROM schema_migrations")).rows.map((row) => row.id));
    for (const file of files) {
      const id = file.slice(0, 4);
      if (done.has(id)) continue;
      const sql = await readFile(`${MIGRATIONS_DIR}${file}`, "utf8");
      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query("INSERT INTO schema_migrations (id) VALUES ($1)", [id]);
        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      }
      logger.info({ migration: id }, "migrated");
    }
  } finally {
    await client.query("SELECT pg_advisory_unlock($1)", [MIGRATION_LOCK_KEY]).catch(() => undefined);
    client.release();
  }
}

/** Pool limits. A stalled database fails calls within seconds instead of queueing them (ADR-0083). */
export const POOL_SETTINGS = { max: 5, connectionTimeoutMillis: 5000, query_timeout: 10_000, statement_timeout: 10_000 } as const;

/** Connects, applies pending migrations, and returns the store. Rejects if PostgreSQL is unreachable. */
export async function openBoardStore(connectionString: string, logger: Logger): Promise<BoardStore> {
  const pool = new pg.Pool({ connectionString, ...POOL_SETTINGS });
  pool.on("error", (err) => logger.error({ err }, "database pool error"));
  try {
    await migrate(pool, logger);
  } catch (err) {
    await pool.end();
    throw err;
  }
  const storeSql = `INSERT INTO board_documents (name, state, updated_at) VALUES ($1, $2, now())
         ON CONFLICT (name) DO UPDATE SET state = EXCLUDED.state, updated_at = now()`;
  return {
    async fetch(name) {
      const result = await pool.query<{ state: Buffer }>("SELECT state FROM board_documents WHERE name = $1", [name]);
      const row = result.rows[0];
      return row ? new Uint8Array(row.state) : null;
    },
    async store(name, state) {
      await pool.query(storeSql, [name, Buffer.from(state)]);
    },
    async reset(name, oldState, newState) {
      // The archive and the new state commit together, or neither does.
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query("INSERT INTO board_history_archive (name, state) VALUES ($1, $2)", [name, Buffer.from(oldState)]);
        await client.query(storeSql, [name, Buffer.from(newState)]);
        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw err;
      } finally {
        client.release();
      }
    },
    agentTokens: postgresTokenStore(pool),
    async close() {
      await pool.end();
    },
  };
}
