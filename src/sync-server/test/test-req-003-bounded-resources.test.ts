import pino from "pino";
import * as Y from "yjs";
import { describe, expect, it } from "vitest";
import { createHistoryReset } from "../src/history.ts";
import { readSettings, SettingsError } from "../src/settings.ts";
import { POOL_SETTINGS } from "../src/storage.ts";

const SECRET = "s".repeat(40);
const relay = { TURN_SECRET: SECRET, TURN_URLS: "turn:127.0.0.1:3478" };

describe("req-003-bounded-resources: database calls time out", () => {
  it("AC-1: the pool sets connection, query, and statement timeouts", () => {
    expect(POOL_SETTINGS.connectionTimeoutMillis).toBe(5000);
    expect(POOL_SETTINGS.query_timeout).toBe(10_000);
    expect(POOL_SETTINGS.statement_timeout).toBe(10_000);
    expect(POOL_SETTINGS.max).toBe(5);
  });
});

describe("req-003-bounded-resources: the relay needs auth unless an operator opts out", () => {
  it("AC-2: auth off with TURN on is refused", () => {
    expect(() => readSettings({ AUTH_DISABLED: "true", ...relay })).toThrow(SettingsError);
    expect(() => readSettings({ AUTH_DISABLED: "true", ...relay })).toThrow(/TURN_WITHOUT_AUTH/);
  });

  it("AC-2: an explicit TURN_WITHOUT_AUTH=true allows it, and auth on needs no opt-in", () => {
    expect(readSettings({ AUTH_DISABLED: "true", TURN_WITHOUT_AUTH: "true", ...relay }).TURN_SECRET).toBe(SECRET);
    expect(readSettings({ OIDC_ISSUER: "https://id.example.com/realms/x", ...relay }).TURN_SECRET).toBe(SECRET);
    expect(readSettings({ AUTH_DISABLED: "true" }).AUTH_DISABLED).toBe("true");
  });

  it("AC-2: TURN_WITHOUT_AUTH takes only true or false", () => {
    expect(() => readSettings({ TURN_WITHOUT_AUTH: "yes" })).toThrow(SettingsError);
  });
});

describe("req-003-bounded-resources: per-board state ends when a board unloads", () => {
  it("AC-3: a changed board leaves nothing tracked after it unloads", () => {
    const history = createHistoryReset({
      settings: { ratio: 4, forceRatio: 8, minBytes: 65536, quietMs: 2000 },
      boards: {},
      logger: pino({ level: "silent" }),
      closeBoard: () => undefined,
    });
    history.noteChange("board:a");
    history.noteChange("board:b");
    expect(history.tracked()).toBe(2);
    history.forget("board:a");
    history.forget("board:b");
    expect(history.tracked()).toBe(0);
  });

  it("AC-3: forget also clears the reset flag of the board", () => {
    const history = createHistoryReset({
      settings: { ratio: 4, forceRatio: 8, minBytes: 65536, quietMs: 2000 },
      boards: {},
      logger: pino({ level: "silent" }),
      closeBoard: () => undefined,
    });
    history.resetting.add("board:a");
    history.forget("board:a");
    expect(history.resetting.has("board:a")).toBe(false);
  });

  it("AC-3: an unload during the store keeps the reset flag until the store answers", async () => {
    let answer: () => void = () => undefined;
    const history = createHistoryReset({
      settings: { ratio: 0, forceRatio: 0, minBytes: 0, quietMs: 0 },
      boards: { reset: () => new Promise<void>((resolve) => (answer = resolve)) },
      logger: pino({ level: "silent" }),
      closeBoard: () => undefined,
    });
    const doc = new Y.Doc();
    doc.getMap("notes").set("n", "text");
    const running = history.afterStore("board:a", doc);
    history.forget("board:a");
    expect(history.resetting.has("board:a")).toBe(true);
    answer();
    await running;
    expect(history.resetting.has("board:a")).toBe(false);
  });
});
