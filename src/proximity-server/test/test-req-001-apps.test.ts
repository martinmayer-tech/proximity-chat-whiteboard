import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AppsError, loadApps, parseApps } from "../src/apps.ts";
import { marker } from "./http-harness.ts";

const distances = { reference: 1, fadeStart: 2, silence: 3, close: 4 };
const entry = (changes: Record<string, unknown> = {}) => ({
  clientId: "web",
  backendClientId: "backend",
  origins: ["https://app.test"],
  distances,
  ...changes,
});
const parse = (apps: unknown, rest: Record<string, unknown> = {}) => parseApps(JSON.stringify({ apps, ...rest }));
const refused = (paths: string) => new AppsError([paths]);

describe("req-001-apps", () => {
  it("fills in the defaults of the contract", () => {
    expect(parse({ board: entry() })).toEqual([
      {
        id: "board",
        clientId: "web",
        backendClientId: "backend",
        origins: ["https://app.test"],
        entry: "ticket",
        distances,
        nearest: 20,
        maxPeople: 100,
        maxVoice: 50,
        messages: { keep: 200, hours: 24, maxLength: 500, perWindow: 10, windowSeconds: 10 },
      },
    ]);
  });

  it("keeps the values of the file", () => {
    const messages = { keep: 5, hours: 1, maxLength: 80, perWindow: 2, windowSeconds: 3 };
    const [app] = parse({ a: { clientId: "web", origins: ["http://localhost:5173", "https://b.test"], entry: "open", distances, nearest: 3, maxPeople: 4, maxVoice: 2, messages } });
    expect(app).toEqual({ id: "a", clientId: "web", origins: ["http://localhost:5173", "https://b.test"], entry: "open", distances, nearest: 3, maxPeople: 4, maxVoice: 2, messages });
  });

  it("fills in the message limits that the file leaves out", () => {
    expect(parse({ a: entry({ messages: { keep: 7 } }) })[0]?.messages).toEqual({ keep: 7, hours: 24, maxLength: 500, perWindow: 10, windowSeconds: 10 });
  });

  it.each([
    ["apps.a.clientId", { clientId: "" }],
    ["apps.a.clientId", { clientId: undefined }],
    ["apps.a.backendClientId", { backendClientId: undefined }],
    ["apps.a.origins", { origins: [] }],
    ["apps.a.origins", { origins: undefined }],
    ["apps.a.origins.0", { origins: ["https://app.test/"] }],
    ["apps.a.origins.0", { origins: ["https://app.test/path"] }],
    ["apps.a.origins.1", { origins: ["https://app.test", "*"] }],
    ["apps.a.origins.0", { origins: ["null"] }],
    ["apps.a.origins.0", { origins: ["ftp://app.test"] }],
    ["apps.a.origins.0", { origins: ["https://user@app.test"] }],
    ["apps.a.origins.0", { origins: ["https://app.test:443"] }],
    ["apps.a.entry", { entry: "closed" }],
    ["apps.a.distances", { distances: undefined }],
    ["apps.a.distances", { distances: { ...distances, close: 2 } }],
    ["apps.a.distances.close", { distances: { ...distances, close: "4" } }],
    ["apps.a.distances.far", { distances: { ...distances, far: 9 } }],
    ["apps.a.nearest", { nearest: 0 }],
    ["apps.a.maxPeople", { maxPeople: 1.5 }],
    ["apps.a.maxVoice", { maxVoice: 0 }],
    ["apps.a.messages.keep", { messages: { keep: 0 } }],
    ["apps.a.messages.hours", { messages: { hours: 0 } }],
    ["apps.a.messages.maxLength", { messages: { maxLength: 4001 } }],
    ["apps.a.messages.perWindow", { messages: { perWindow: 0 } }],
    ["apps.a.messages.windowSeconds", { messages: { windowSeconds: 0 } }],
    ["apps.a.messages.extra", { messages: { extra: 1 } }],
    ["apps.a.origin", { origin: "https://app.test" }],
  ])("stops at a bad %s", (path, changes) => {
    expect(() => parse({ a: entry(changes) })).toThrow(refused(path));
  });

  it.each(["A", "-a", "a_b", "a/b", "", "a".repeat(64)])("refuses the app id %j", (id) => {
    expect(() => parse({ [id]: entry() })).toThrow("invalid apps file: apps.");
  });

  it("accepts the longest app id", () => {
    const id = "a".repeat(63);
    expect(parse({ [id]: entry() })[0]?.id).toBe(id);
  });

  it("stops at an unknown field beside the apps, and at a list with no app", () => {
    expect(() => parse({ a: entry() }, { version: 1 })).toThrow(refused("version"));
    expect(() => parse({})).toThrow(refused("apps"));
  });

  it("stops at a client id that two entries or two roles share", () => {
    expect(() => parse({ a: entry(), b: entry({ backendClientId: "b2" }) })).toThrow(refused("apps.b.clientId"));
    expect(() => parse({ a: entry(), b: entry({ clientId: "b1" }) })).toThrow(refused("apps.b.backendClientId"));
    expect(() => parse({ a: entry(), b: entry({ clientId: "backend", backendClientId: "b2" }) })).toThrow(refused("apps.b.clientId"));
    expect(() => parse({ a: entry({ backendClientId: "web" }) })).toThrow(refused("apps.a.backendClientId"));
  });

  it("takes ticket as a written entry, and two open apps with no backend", () => {
    expect(parse({ a: entry({ entry: "ticket" }) })[0]?.entry).toBe("ticket");
    const open = { entry: "open", backendClientId: undefined };
    expect(parse({ a: entry(open), b: entry({ ...open, clientId: "b1" }) })).toHaveLength(2);
  });

  it("lets two apps share an origin", () => {
    expect(parse({ a: entry(), b: entry({ clientId: "b1", backendClientId: "b2" }) })).toHaveLength(2);
  });

  it("never repeats a value of the file", () => {
    const bad = marker();
    expect(() => parse({ a: entry({ origins: [bad], entry: bad, nearest: bad }) })).toThrow(refused("apps.a.origins.0, apps.a.entry, apps.a.nearest"));
    expect(() => parseApps(`{"apps": ${bad}`)).toThrow(refused("not JSON"));
    expect(() => parseApps("[]")).toThrow(refused("not an object"));
  });

  it("reads a file, and says which setting holds a path that it can't read", async () => {
    const folder = await mkdtemp(join(tmpdir(), "apps-"));
    try {
      const file = join(folder, "apps.json");
      await writeFile(file, JSON.stringify({ apps: { a: entry() } }));
      expect((await loadApps(file)).map((app) => app.id)).toEqual(["a"]);
      await expect(loadApps(join(folder, "missing.json"))).rejects.toThrow(new Error("can't read the file that APPS_FILE names"));
    } finally {
      await rm(folder, { recursive: true });
    }
  });
});
