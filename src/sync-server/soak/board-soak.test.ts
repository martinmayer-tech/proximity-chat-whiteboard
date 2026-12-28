import { fork, type ChildProcess } from "node:child_process";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import pg from "pg";
import pino from "pino";
import { afterAll, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import { createSyncServer } from "../src/server.ts";
import { openBoardStore, type BoardStore } from "../src/storage.ts";
import { BOARD, NOTES_EACH, snapshot, type SoakDone } from "./soak-clients.ts";
import { growthAllowed, heapDrift, soakSettings, windowsWithoutStore } from "./soak-settings.ts";

// The board soak (0000072 REQ-001, ADR-0070). TEST_DATABASE_URL names an admin connection, as for the durable board tests.
const ADMIN_URL = process.env.TEST_DATABASE_URL;
const CLIENTS = fileURLToPath(new URL("./soak-clients.ts", import.meta.url));
const settings = soakSettings(process.env);
const SAMPLE_MS = 15_000;
const WARM_MS = 60_000;
const SOAK_HISTORY = { minBytes: 32 * 1024, forceRatio: 3 };
const WINDOW_MS = 30_000;
const MIB = 1024 * 1024;
const silent = pino({ level: "silent" });

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function heap(): number {
  (globalThis as { gc?: () => void }).gc?.();
  return process.memoryUsage().heapUsed;
}

/** Wraps the PostgreSQL store, and records each store time and failure. */
function countingStore(inner: BoardStore, started: () => number) {
  const times: number[] = [];
  let failures = 0;
  const store: BoardStore = {
    fetch: (name) => inner.fetch(name),
    reset: async (name, oldState, newState) => {
      if (!inner.reset) throw new Error("store has no reset");
      await inner.reset(name, oldState, newState);
      times.push(Date.now() - started());
    },
    async store(name, state) {
      try {
        await inner.store(name, state);
        times.push(Date.now() - started());
      } catch (err) {
        failures += 1;
        throw err;
      }
    },
    agentTokens: inner.agentTokens,
    members: inner.members,
    close: () => inner.close(),
  };
  return { store, times, failures: () => failures };
}

function next<T>(child: ChildProcess): Promise<T> {
  return new Promise((resolve, reject) => {
    const onExit = (code: number | null) => reject(new Error(`soak clients exited with ${code}`));
    child.once("exit", onExit);
    child.once("message", (message) => {
      child.off("exit", onExit);
      resolve(message as T);
    });
  });
}

let admin: pg.Client | undefined;
let database: string | undefined;
let clients: ChildProcess | undefined;

afterAll(async () => {
  clients?.kill();
  if (admin && database) await admin.query(`DROP DATABASE IF EXISTS ${database} WITH (FORCE)`);
  await admin?.end();
});

describe.skipIf(ADMIN_URL === undefined)("req-001-board-soak: a busy board stays steady for minutes", () => {
  it(
    `AC-1 to AC-3: ${settings.clients} clients edit for ${settings.seconds} seconds with steady heap and stores`,
    async () => {
      admin = new pg.Client({ connectionString: ADMIN_URL });
      await admin.connect();
      database = `board_soak_${randomUUID().replaceAll("-", "")}`;
      await admin.query(`CREATE DATABASE ${database}`);
      const url = new URL(ADMIN_URL ?? "");
      url.pathname = `/${database}`;

      let start = Date.now();
      const counted = countingStore(await openBoardStore(url.toString(), silent), () => start);
      // The short soak builds less history than the defaults wait for, so it resets sooner (ADR-0078).
      const server = createSyncServer({ port: 0, logger: silent, store: counted.store, auth: { disabled: true }, history: SOAK_HISTORY });
      await server.listen();

      clients = fork(CLIENTS, [String(server.port), String(settings.clients), String(settings.seconds)], {
        execArgv: ["--experimental-strip-types", "--no-warnings"],
      });
      await next<{ type: "ready" }>(clients);

      start = Date.now();
      counted.times.length = 0;
      const samples: { at: number; heap: number }[] = [];
      const finished = next<SoakDone>(clients);
      clients.send({ type: "start" });
      let ended = false;
      void finished.then(() => (ended = true), () => (ended = true));
      while (!ended && Date.now() - start < settings.seconds * 1000) {
        await sleep(SAMPLE_MS);
        if (Date.now() - start <= settings.seconds * 1000) samples.push({ at: Date.now() - start, heap: heap() });
      }
      const done = await finished;
      const editEnd = settings.seconds * 1000;

      const exited = new Promise((resolve) => clients?.once("exit", resolve));
      clients.send({ type: "leave" });
      await exited;
      await vi.waitFor(() => expect(server.openBoards()).toBe(0), { timeout: 10_000 });
      const unstored = await server.destroy();

      const reread = await openBoardStore(url.toString(), silent);
      const state = await reread.fetch(BOARD);
      await reread.close();
      const stored = new Y.Doc();
      if (state) Y.applyUpdate(stored, state);

      const warm = samples.find((sample) => sample.at >= WARM_MS) ?? samples[0];
      const last = samples.at(-1);
      const empty = windowsWithoutStore(counted.times, 0, editEnd, WINDOW_MS);
      // Vitest holds console output from a passing test, so the summary goes straight to stderr.
      process.stderr.write(
        `soak: clients=${settings.clients} seconds=${settings.seconds} edits=${done.edits} stores=${counted.times.length} ` +
          `failures=${counted.failures()} resets=${server.historyResets()} clientResets=${done.resets} storedKiB=${((state?.byteLength ?? 0) / 1024).toFixed(0)} ` +
          `heapMiB=${samples.map((sample) => (sample.heap / MIB).toFixed(1)).join(",")}\n`,
      );

      // AC-1: every client holds the same notes, and no socket closed.
      expect(done.converged).toBe(true);
      expect(done.noteCount).toBe(settings.clients * NOTES_EACH);
      expect(done.closed).toEqual(Array(settings.clients).fill(""));
      // AC-2: the server heap stays within the allowed growth from the warm sample.
      expect(warm && last).toBeTruthy();
      expect(last!.heap - warm!.heap).toBeLessThanOrEqual(growthAllowed(warm!.heap));
      // AC-5 (0000077): history resets keep the heap flat after warm-up (ADR-0078).
      expect(server.historyResets()).toBeGreaterThanOrEqual(1);
      expect(heapDrift(samples)).toBeLessThanOrEqual(4 * MIB);
      // AC-3: no failed store, a store in each window, and the stored board matches the clients.
      expect(counted.failures()).toBe(0);
      expect(unstored).toEqual([]);
      expect(empty).toEqual([]);
      expect(snapshot(stored)).toBe(done.snapshot);
    },
    (settings.seconds + 120) * 1000,
  );
});
