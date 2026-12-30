import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { parse } from "yaml";
import { startHarness, type Harness } from "./http-harness.ts";
import { fakeAudio, gate, startLive, until } from "./live-harness.ts";

const position = { x: 1, y: 1 };
const guarantees = parse(readFileSync(new URL("../../../contract/guarantees.yaml", import.meta.url), "utf8")) as Record<string, string>;

describe("0000128 req-001: the guarantees of the contract", () => {
  let h: Harness | undefined;
  afterEach(async () => {
    await h?.close();
    h = undefined;
  });

  it("each guarantee has a test with its name", () => {
    const files = [import.meta.url, new URL("../../proximity-client/test/test-req-004-contract.test.ts", import.meta.url)];
    const tests = files.map((file) => readFileSync(new URL(file), "utf8")).join("\n");
    expect(Object.keys(guarantees).length).toBeGreaterThan(0);
    for (const name of Object.keys(guarantees)) expect(tests, name).toContain(`it("${name}: `);
  });

  it("message-ids: a page, a newcomer, and the backend see one id for a message", async () => {
    const { enter, spaces, app } = await startLive();
    const ada = await enter("ada", { position });
    ada.send({ type: "say", text: "one", ref: "1" });
    ada.send({ type: "say", text: "two", ref: "2" });
    const ids = [(await ada.next("message")).message.id, (await ada.next("message")).message.id];
    expect(new Set(ids).size).toBe(2);
    const bo = await enter("bo");
    expect(bo.all("welcome")[0]!.messages.map(({ id }) => id)).toEqual(ids);
    for (let i = 0; i < 2; i++) expect(spaces.messages(app, "hall", { limit: 200 }).map(({ id }) => id)).toEqual(ids);
  });

  it("message-order: people and agents share one order, oldest first", async () => {
    const { enter, spaces, app } = await startLive();
    const ada = await enter("ada", { position });
    ada.send({ type: "say", text: "first", ref: "1" });
    await ada.next("message");
    spaces.post(app, "hall", { kind: "agent", id: "helper", name: "Helper" }, "second", position);
    ada.send({ type: "say", text: "third", ref: "2" });
    await until(() => ada.all("message").length === 3);
    expect(spaces.messages(app, "hall", { limit: 200 }).map(({ text }) => text)).toEqual(["first", "second", "third"]);
  });

  it("person-id: the userId is the sub claim", async () => {
    h = await startHarness();
    const token = await h.issuer.person(h.board, "sub-of-ada", { name: "Ada", preferredUsername: "ada" });
    expect((await h.call("GET", "/api/v1/me", { token })).body).toMatchObject({ userId: "sub-of-ada" });
  });

  it("person-names: a name with an at sign never shows", async () => {
    h = await startHarness();
    const nameOf = async (name: string, preferredUsername: string) => {
      const token = await h!.issuer.person(h!.board, "sub-of-ada", { name, preferredUsername });
      return ((await h!.call("GET", "/api/v1/me", { token })).body as { name: string }).name;
    };
    expect(await nameOf("ada@example.test", "ada")).toBe("ada");
    expect(await nameOf("ada@example.test", "ada@example.test")).toBe("sub-of-ada");
  });

  it("agent-names: the name goes out as sent, without control characters, up to 100 characters", async () => {
    h = await startHarness();
    const token = await h.issuer.backend(h.board);
    const nameOf = async (name: string) => {
      const answer = await h!.call("POST", "/api/v1/spaces/s1/messages", { token, body: { agent: { id: "helper", name }, text: "hi", position } });
      return (answer.body as { from: { name: string } }).from.name;
    };
    expect(await nameOf("helper@example.test")).toBe("helper@example.test");
    expect(await nameOf("Hel\u0000per\u200b")).toBe("Helper");
    expect(await nameOf("a".repeat(120))).toBe("a".repeat(100));
  });

  it("removal: the person is out at once, while LiveKit still works on the audio", async () => {
    const livekit = gate();
    const audio = fakeAudio({ remove: () => livekit.promise });
    const { enter, spaces, app, tickets } = await startLive({ audio });
    const tabs = [await enter("ada"), await enter("ada")];
    tabs[0]!.send({ type: "voice", state: "live" });
    await tabs[0]!.next("audio");
    tickets.issue(app, "hall", "ada");
    spaces.remove(app, "hall", "ada");
    // No wait came before these lines, so the answer of the route goes out after them.
    expect(spaces.people(app, "hall")).toEqual([]);
    expect(tickets.open.size).toBe(0);
    for (const tab of tabs) expect(await tab.closed).toEqual({ code: 4403, reason: "removed" });
    livekit.open();
  });
});
