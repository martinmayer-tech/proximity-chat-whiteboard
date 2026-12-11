import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import pg from "pg";
import type { Logger } from "pino";

const MIGRATIONS_DIR = fileURLToPath(new URL("../migrations/", import.meta.url));
const MIGRATION_FILE = /^(\d{4})-[a-z0-9-]+\.sql$/;
// Any fixed key works. It must stay the same across releases.
const MIGRATION_LOCK_KEY = 7_340_021;

/** The PostgreSQL store for board state. `sync-server` owns both tables. */
export interface BoardStore {
  fetch(name: string): Promise<Uint8Array | null>;
  store(name: string, state: Uint8Array): Promise<void>;
  close(): Promise<void>;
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

/** Connects, applies pending migrations, and returns the store. Rejects if PostgreSQL is unreachable. */
export async function openBoardStore(connectionString: string, logger: Logger): Promise<BoardStore> {
  const pool = new pg.Pool({ connectionString, max: 5 });
  pool.on("error", (err) => logger.error({ err }, "database pool error"));
  try {
    await migrate(pool, logger);
  } catch (err) {
    await pool.end();
    throw err;
  }
  return {
    async fetch(name) {
      const result = await pool.query<{ state: Buffer }>("SELECT state FROM board_documents WHERE name = $1", [name]);
      const row = result.rows[0];
      return row ? new Uint8Array(row.state) : null;
    },
    async store(name, state) {
      await pool.query(
        `INSERT INTO board_documents (name, state, updated_at) VALUES ($1, $2, now())
         ON CONFLICT (name) DO UPDATE SET state = EXCLUDED.state, updated_at = now()`,
        [name, Buffer.from(state)],
      );
    },
    async close() {
      await pool.end();
    },
  };
}
