import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { check, entriesWithoutVersion, readContract } from "../scripts/contract-check.ts";
import { compareContracts, levelOf, versionProblem, type Contract } from "../scripts/contract-diff.ts";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

// The tests change the real contract, so they reach the parts that matter to an app.
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return */
type Draft = { openapi: any; frames: any; limits: any; guarantees: any; sdk: any };

function changed(edit: (draft: Draft) => unknown): string[] {
  const before: Contract = readContract(read);
  const after: Draft = structuredClone(before);
  edit(after);
  return compareContracts(before, after).map(({ level, where, what }) => `${level}: ${where}: ${what}`);
}

const TICKETS = "/api/v1/spaces/{space}/tickets";
const MESSAGES = "/api/v1/spaces/{space}/messages";
const ticketAnswer = (draft: Draft) => draft.openapi.paths[TICKETS].post.responses["201"].content["application/json"].schema;
const messageBody = (draft: Draft) => draft.openapi.paths[MESSAGES].post.requestBody.content["application/json"].schema;
const errorCodes = (draft: Draft) => draft.openapi.components.responses.Error.content["application/json"].schema.properties.error["x-extensible-enum"] as string[];

describe("0000128 req-003: the size of a change", () => {
  it("no change, new notes, and the internal route count as nothing", () => {
    expect(changed(() => undefined)).toEqual([]);
    const quiet = changed((draft) => {
      draft.openapi.paths[TICKETS].post.summary = "Other words";
      draft.openapi.info.version = "9.9.9";
      delete draft.openapi.paths["/api/v1/livekit/webhook"];
    });
    expect(quiet).toEqual([]);
  });

  it.each<[string, (draft: Draft) => unknown, string]>([
    ["a route goes", (d) => delete d.openapi.paths[TICKETS], `route POST ${TICKETS}: removed`],
    ["a status goes", (d) => delete d.openapi.paths[TICKETS].post.responses["201"], `POST ${TICKETS} 201: removed`],
    ["an answer loses a field", (d) => delete ticketAnswer(d).properties.expiresAt, `POST ${TICKETS} 201 application/json.expiresAt: removed`],
    ["an answer may leave out a field", (d) => (ticketAnswer(d).required = ["ticket"]), `POST ${TICKETS} 201 application/json.expiresAt: no longer required`],
    ["an answer changes a type", (d) => (ticketAnswer(d).properties.ticket.type = "integer"), `POST ${TICKETS} 201 application/json.ticket: type changed`],
    ["a call needs a new field", (d) => Object.assign(messageBody(d), { required: ["agent", "text", "position", "colour"], properties: { ...messageBody(d).properties, colour: { type: "string" } } }), `POST ${MESSAGES} body application/json.colour: added`],
    ["a call needs a field that was optional", (d) => (d.openapi.paths[MESSAGES].get.parameters[0].required = true), `GET ${MESSAGES} query after: now required`],
    ["a call takes a smaller number", (d) => (d.openapi.paths[MESSAGES].get.parameters[1].schema.maximum = 100), `GET ${MESSAGES} query limit: maximum from 200 to 100`],
    ["a path takes other names", (d) => (d.openapi.components.parameters.Space.schema.pattern = "^x$"), `POST ${TICKETS} path space: pattern changed`],
    ["a route needs other rights", (d) => (d.openapi.paths[TICKETS].post.security = [{ personToken: [] }]), `POST ${TICKETS}: security changed`],
    ["an error code goes", (d) => errorCodes(d).splice(errorCodes(d).indexOf("rate-limited"), 1), `POST ${TICKETS} 429 application/json.error: "rate-limited" removed`],
    ["a frame goes", (d) => delete d.frames.fromService.moved, "fromService moved: removed"],
    ["a page must send more", (d) => d.frames.fromPage.join.required.push("ticket"), "fromPage join.ticket: now required"],
    ["the service sends a new voice state", (d) => d.frames.schemas.VoiceState.enum.push("away"), 'fromService joined.person.voice: "away" added'],
    ["a close reason goes", (d) => (d.frames.closeCodes["4403"] = ["app", "origin", "ticket"]), 'close code 4403: "removed" removed'],
    ["a limit gets lower", (d) => (d.limits.defaults.maxPeople = 50), "defaults maxPeople: from 100 to 50"],
    ["a window gets longer", (d) => (d.limits.defaults.messageWindowSeconds = 60), "defaults messageWindowSeconds: from 10 to 60"],
    ["a guarantee goes", (d) => delete d.guarantees["person-id"], "guarantee person-id: removed"],
    ["the SDK loses an export", (d) => delete d.sdk.inRange, "SDK inRange: removed"],
    ["the SDK loses a call", (d) => delete d.sdk.Chat.members.mute, "SDK Chat.mute: removed"],
    ["the SDK changes a call", (d) => (d.sdk.Chat.members.move.type = "(x: number, y: number) => void"), "SDK Chat.move: type changed"],
    ["the SDK loses an error code", (d) => d.sdk.ChatErrorCode.choices.splice(0, 1), 'SDK ChatErrorCode: "aborted" removed'],
    ["the SDK needs a new option", (d) => (d.sdk.JoinOptions.members.region = { type: "string" }), "SDK JoinOptions.region: added"],
    ["the SDK needs an option that was free", (d) => delete d.sdk.JoinOptions.members.ticket.optional, "SDK JoinOptions.ticket: now always there"],
  ])("major: %s", (_name, edit, line) => {
    const lines = changed(edit);
    expect(lines).toContain(`major: ${line}`);
  });

  it.each<[string, (draft: Draft) => unknown, string]>([
    ["a new route", (d) => (d.openapi.paths["/api/v1/new"] = { get: { responses: {} } }), "route GET /api/v1/new: added"],
    ["a new field in an answer", (d) => (ticketAnswer(d).properties.colour = { type: "string" }), `POST ${TICKETS} 201 application/json.colour: added`],
    ["a new field that a call may leave out", (d) => (messageBody(d).properties.colour = { type: "string" }), `POST ${MESSAGES} body application/json.colour: added`],
    ["a call takes a larger number", (d) => (d.openapi.paths[MESSAGES].get.parameters[1].schema.maximum = 500), `GET ${MESSAGES} query limit: maximum from 200 to 500`],
    ["a new error code", (d) => errorCodes(d).push("too-cold"), `POST ${TICKETS} 429 application/json.error: "too-cold" added`],
    ["a new frame", (d) => (d.frames.fromService.waved = { type: "object" }), "fromService waved: added"],
    ["a higher limit", (d) => (d.limits.defaults.maxPeople = 500), "defaults maxPeople: from 100 to 500"],
    ["a reworded guarantee", (d) => (d.guarantees["person-id"] = "Other words."), "guarantee person-id: reworded. Read both, and choose a major version if it promises less"],
    ["a new SDK error code", (d) => d.sdk.ChatErrorCode.choices.push("too-cold"), 'SDK ChatErrorCode: "too-cold" added'],
    ["a new SDK call", (d) => (d.sdk.Chat.members.wave = { type: "() => void" }), "SDK Chat.wave: added"],
    ["a new SDK option", (d) => (d.sdk.JoinOptions.members.region = { type: "string", optional: true }), "SDK JoinOptions.region: added"],
  ])("minor: %s", (_name, edit, line) => {
    const lines = changed(edit);
    expect(lines).toContain(`minor: ${line}`);
    expect(lines.filter((entry) => entry.startsWith("major"))).toEqual([]);
  });

  it("a change of a kind that it doesn't know is major", () => {
    expect(changed((d) => (ticketAnswer(d).not = {}))).toEqual([`major: POST ${TICKETS} 201 application/json: not changed`]);
  });
});

describe("0000128 req-003: the version that a change needs", () => {
  it.each([
    ["none", "1.0.0", "1.0.0", undefined],
    ["none", "1.0.0", "1.0.1", undefined],
    ["none", "1.2.0", "1.1.9", "went back"],
    ["minor", "1.0.0", "1.0.0", "needs contract version 1.1.0"],
    ["minor", "1.0.0", "1.0.1", "needs contract version 1.1.0"],
    ["minor", "1.0.0", "1.1.0", undefined],
    ["minor", "1.0.0", "2.0.0", undefined],
    ["major", "1.4.0", "1.5.0", "needs contract version 2.0.0"],
    ["major", "1.4.0", "2.0.0", undefined],
  ] as const)("%s from %s to %s", (level, before, after, problem) => {
    if (problem === undefined) expect(versionProblem(level, before, after)).toBeUndefined();
    else expect(versionProblem(level, before, after)).toContain(problem);
  });

  it("takes the largest change, and refuses a version that is none", () => {
    expect(levelOf([])).toBe("none");
    expect(levelOf([{ level: "minor", where: "", what: "" }])).toBe("minor");
    expect(levelOf([{ level: "minor", where: "", what: "" }, { level: "major", where: "", what: "" }])).toBe("major");
    expect(() => versionProblem("none", "1.0.0", "v1")).toThrow("no version");
  });

  it("finds a changelog entry that doesn't name the version", () => {
    const entries = [
      { path: "good.md", text: "# A\n\n**Contract:** 1.1.0\n" },
      { path: "old.md", text: "**Contract:** 1.0.0" },
      { path: "none.md", text: "# B" },
    ];
    expect(entriesWithoutVersion(entries, "1.1.0")).toEqual(["old.md", "none.md"]);
  });
});

describe("0000128 req-003: the check in a repository", () => {
  const root = mkdtempSync(join(tmpdir(), "contract-check-"));
  const git = (...args: string[]) => execFileSync("git", ["-C", root, "-c", "user.name=t", "-c", "user.email=t@example.test", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const edit = (path: string, from: string, to: string) => {
    const text = readFileSync(join(root, path), "utf8");
    expect(text).toContain(from);
    writeFileSync(join(root, path), text.replace(from, to));
  };
  const openapi = join(root, "contract/openapi.yaml");
  const setVersion = (version: string) => writeFileSync(openapi, readFileSync(openapi, "utf8").replace(/^ {2}version: .*$/m, `  version: ${version}`));
  let lines: string[] = [];
  const run = (base = "HEAD") => {
    lines = [];
    return check(base, root, (line) => lines.push(line));
  };

  beforeAll(() => {
    git("init", "--quiet");
    git("commit", "--quiet", "--allow-empty", "-m", "empty");
    git("tag", "empty");
    cpSync(join(ROOT, "contract"), join(root, "contract"), { recursive: true });
    // The tests below raise the version, so they start from a fixed one.
    setVersion("1.0.0");
    mkdirSync(join(root, "plan/changelog"), { recursive: true });
    git("add", ".");
    git("commit", "--quiet", "-m", "contract");
  });
  beforeEach(() => void git("reset", "--quiet", "--hard"));
  afterAll(() => rmSync(root, { recursive: true, force: true }));

  it("a removed field fails, and passes with a new major version", () => {
    expect(run()).toBe(0);
    edit("contract/live-frames.yaml", "      peerId: { type: string }\n      userId: { type: string }\n      name: { type: string }\n      app: { type: string }\n", "      peerId: { type: string }\n      userId: { type: string }\n      name: { type: string }\n");
    expect(run()).toBe(1);
    expect(lines).toContain("major: fromService welcome.app: removed");
    expect(lines.at(-1)).toContain("needs contract version 2.0.0");
    setVersion("2.0.0");
    expect(run()).toBe(0);
  });

  it("an added route needs a minor version", () => {
    edit("contract/openapi.yaml", "paths:\n", "paths:\n  /api/v1/new:\n    get:\n      responses: {}\n");
    expect(run()).toBe(1);
    setVersion("1.1.0");
    expect(run()).toBe(0);
  });

  it("a new changelog entry names the version", () => {
    const path = "plan/changelog/0000999-x.md";
    writeFileSync(join(root, path), "# X\n");
    git("add", path);
    expect(run()).toBe(1);
    expect(lines.at(-1)).toContain(path);
    edit(path, "# X\n", "# X\n\n**Contract:** 1.0.0\n");
    expect(run()).toBe(0);
  });

  it("takes a base with no contract as the start, and refuses a base that doesn't exist", () => {
    expect(run("empty")).toBe(0);
    expect(lines[0]).toContain("is the first one");
    expect(() => run("no-such-branch")).toThrow();
  });
});
