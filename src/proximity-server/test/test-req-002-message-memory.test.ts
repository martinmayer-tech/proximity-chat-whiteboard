import { setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import type { Author } from "proximity-model";
import { describe, expect, it } from "vitest";
import { cleanName } from "../src/auth.ts";
import { MESSAGE_OVERHEAD, createMessageBudget, messageBytes } from "../src/budget.ts";
import { cleanText } from "../src/messages.ts";
import type { App } from "../src/types.ts";
import { makeApp, startLive, until } from "./live-harness.ts";

const POINT = { x: 1, y: 2 };
const LIMITS = makeApp().messages;
const agent: Author = { kind: "agent", id: "helper", name: "Helper" };
/** One message of `size` ASCII characters costs this much. */
const cost = (size: number) => messageBytes(agent, "x".repeat(size));

setFlagsFromString("--expose-gc");
const collect = runInNewContext("gc") as () => void;

/** The heap bytes that stay in use for each of many results. */
function heldBytes(make: (index: number) => unknown, count = 2000): number {
  const kept: unknown[] = [];
  collect();
  const before = process.memoryUsage().heapUsed;
  for (let index = 0; index < count; index++) kept.push(make(index));
  collect();
  const held = (process.memoryUsage().heapUsed - before) / count;
  expect(kept).toHaveLength(count);
  return held;
}

describe("req-002-message-memory: one text", () => {
  // JSON.parse makes a fresh string for each call, as a frame does.
  const fresh = (text: string) => JSON.parse(JSON.stringify(text)) as string;

  it("holds the clean text only, not the text around it", () => {
    const padding = " ".repeat(1500);
    expect(heldBytes((index) => cleanText(fresh(`${padding}hello to number ${index}${padding}`), 500))).toBeLessThan(200);
  });

  it("holds the clean name only, not the text around it", () => {
    const padding = " ".repeat(8000);
    expect(heldBytes((index) => cleanName(fresh(`${padding}Person number ${index}${padding}`)))).toBeLessThan(200);
  });

  it("refuses a raw text far past the limit before it reads it", () => {
    expect(cleanText(`${" ".repeat(98)}ab`, 0 + 2)).toBe("ab");
    expect(cleanText(`${" ".repeat(106)}ab`, 2)).toBe("ab");
    expect(cleanText(`${" ".repeat(107)}ab`, 2)).toBeUndefined();
    // The longest text that fits still passes: two units for each character.
    expect(cleanText("😀".repeat(4000), 4000)).toHaveLength(8000);
  });

  it("counts one byte for each plain character, and two for each unit of others", () => {
    expect(cost(10) - cost(0)).toBe(10);
    const names = 2 * (agent.id.length + agent.name.length);
    expect(messageBytes(agent, "")).toBe(MESSAGE_OVERHEAD + names);
    expect(messageBytes(agent, "é😀")).toBe(MESSAGE_OVERHEAD + names + 6);
  });

  it("charges at least what a message really holds", async () => {
    const { spaces, app } = await startLive({ app: makeApp({ messages: { ...LIMITS, keep: 5000, windowSeconds: 0 } }) });
    const text = "😀".repeat(100);
    const real = heldBytes((index) => spaces.post(app, "hall", { kind: "agent", id: fresh("agent-number-1"), name: fresh("Agent number 1") }, fresh(text), { x: index + 0.5, y: 0.5 }));
    expect(real).toBeLessThan(messageBytes({ kind: "agent", id: "agent-number-1", name: "Agent number 1" }, text));
  });
});

describe("req-002-message-memory: the budget", () => {
  /** An empty window, so the rate never refuses. */
  const free = { ...LIMITS, maxLength: 4000, windowSeconds: 0 };
  const setup = async (messages: number, app: App = makeApp({ messages: free }), appCount = 1) => {
    const harness = await startLive({ app, maxMessageBytes: (messages + 0.5) * cost(1) * appCount, appCount });
    const texts = (space: string, of = app) => harness.spaces.messages(of, space, { limit: 200 }).map(({ text }) => text).join("");
    const post = (space: string, text: string, of = app) => void harness.spaces.post(of, space, agent, text, POINT);
    return { ...harness, texts, post };
  };

  it("drops the oldest message of the empty spaces first, whatever space it is in", async () => {
    const { enter, texts, post } = await setup(6);
    await enter("ann", { space: "busy" });
    post("busy", "1");
    post("one", "2");
    post("two", "3");
    post("one", "4");
    post("two", "5");
    post("busy", "6");
    const all = () => [texts("busy"), texts("one"), texts("two")];
    expect(all()).toEqual(["16", "24", "35"]);
    post("busy", "7");
    expect(all()).toEqual(["167", "4", "35"]);
    post("one", "8");
    expect(all()).toEqual(["167", "48", "5"]);
    post("busy", "9");
    expect(all()).toEqual(["1679", "8", "5"]);
  });

  it("forgets an empty space with its last message", async () => {
    const { enter, spaces, app, post } = await setup(1);
    await enter("ann", { space: "busy" });
    post("idle", "1");
    expect(spaces.count(app.id)).toBe(2);
    post("busy", "2");
    expect(spaces.count(app.id)).toBe(1);
  });

  it("drops the oldest of all once no empty space holds any", async () => {
    const { enter, texts, post } = await setup(3);
    const ann = await enter("ann", { space: "a" });
    await enter("bob", { space: "b" });
    for (const [space, text] of [["b", "1"], ["a", "2"], ["b", "3"], ["a", "4"]] as const) post(space, text);
    expect([texts("a"), texts("b")]).toEqual(["24", "3"]);
    ann.send({ type: "say", text: "5", ref: "5", position: POINT });
    await ann.next("message");
    await ann.next("message");
    await ann.next("message");
    expect(texts("a")).toContain("5");
    expect(texts("b")).toBe("3");
  });

  it("follows a space as people leave it and come back", async () => {
    const { enter, spaces, app, texts, post } = await setup(4);
    const ann = await enter("ann", { space: "a" });
    await enter("bob", { space: "b" });
    for (const [space, text] of [["b", "1"], ["a", "2"], ["a", "3"], ["b", "4"]] as const) post(space, text);
    ann.socket.close();
    await until(() => spaces.people(app, "a").length === 0);
    post("b", "5");
    expect([texts("a"), texts("b")]).toEqual(["3", "145"]);
    await enter("ann", { space: "a" });
    post("b", "6");
    expect([texts("a"), texts("b")]).toEqual(["3", "456"]);
  });

  it("gives room back when the ring, the time, or the space cap drops a message", async () => {
    let time = Date.now();
    const app = makeApp({ messages: { ...free, keep: 2, hours: 1 } });
    const harness = await startLive({ app, now: () => time, maxMessageBytes: 4 * cost(1), maxSpaces: 2 });
    const { spaces } = harness;
    const texts = (space: string) => spaces.messages(app, space, { limit: 200 }).map(({ text }) => text).join("");
    const post = (space: string, text: string) => void spaces.post(app, space, agent, text, POINT);
    for (const text of ["1", "2", "3", "4", "5"]) post("a", text);
    post("b", "6");
    post("b", "7");
    expect([texts("a"), texts("b")]).toEqual(["45", "67"]);
    post("c", "8");
    post("c", "9");
    expect([texts("a"), texts("b"), texts("c")]).toEqual(["", "67", "89"]);
    time += 3_600_000;
    spaces.sweep();
    expect(spaces.count(app.id)).toBe(0);
    for (const [space, text] of [["a", "1"], ["a", "2"], ["b", "3"], ["b", "4"]] as const) post(space, text);
    expect([texts("a"), texts("b")]).toEqual(["12", "34"]);
  });

  it("keeps each app within its share, and never takes from another", async () => {
    const other = makeApp({ id: "other", messages: free });
    const { texts, post } = await setup(2, undefined, 2);
    post("hall", "1", other);
    post("hall", "2", other);
    for (const text of ["a", "b", "c", "d", "e"]) post("hall", text);
    expect(texts("hall")).toBe("de");
    expect(texts("hall", other)).toBe("12");
  });

  it("keeps a new message, even alone in an empty space or past the whole share", async () => {
    const { enter, texts, post } = await setup(2);
    await enter("ann", { space: "busy" });
    post("busy", "1");
    post("busy", "2");
    post("idle", "3");
    expect([texts("busy"), texts("idle")]).toEqual(["2", "3"]);
    post("idle", "x".repeat(2000));
    expect([texts("busy"), texts("idle").length]).toEqual(["", 2000]);
  });

  it("holds the bytes under the budget through a flood, at a steady cost", async () => {
    const { spaces, app, post } = await setup(500);
    const long = "y".repeat(500);
    const run = (from: number) => {
      const start = performance.now();
      for (let index = from; index < from + 4000; index++) post(`s${index % 900}`, long);
      return performance.now() - start;
    };
    run(0);
    expect(spaces.messageBytes(app.id)).toBeLessThanOrEqual(500 * cost(1));
    expect(spaces.messageBytes(app.id)).toBeGreaterThan(400 * cost(1));
    expect(run(4000)).toBeLessThan(2000);
  });

  it("orders many holders by their oldest key, also after changes", () => {
    const keys = new Map<string, string[]>();
    const holder = (name: string, ...own: string[]) => {
      keys.set(name, own);
      return { name, empty: true, oldest: () => keys.get(name)?.[0] };
    };
    const budget = createMessageBudget<ReturnType<typeof holder>>(Infinity);
    const holders = [holder("a", "05", "06"), holder("b", "03", "09"), holder("c", "01"), holder("d", "04", "08"), holder("e", "02", "07")];
    for (const each of holders) budget.queue(each);
    const order: string[] = [];
    for (let next = budget.next(); next; next = budget.next()) order.push(keys.get(next.name)!.shift()!);
    expect(order).toEqual(["01", "02", "03", "04", "05", "06", "07", "08", "09"]);
  });

  it("counts the bytes of a dropped space out at once", async () => {
    const { spaces, app, post } = await setup(10, undefined, 1);
    post("hall", "1");
    expect(spaces.messageBytes(app.id)).toBe(cost(1));
    const small = await startLive({ maxSpaces: 1, app: makeApp({ messages: free }) });
    for (const space of ["first", "second"]) small.spaces.post(small.app, space, agent, "1", POINT);
    expect(small.spaces.messageBytes(small.app.id)).toBe(cost(1));
  });

  it("takes back a holder that was away, and forgets one that stays away", () => {
    const keys: Record<string, string | undefined> = { a: "1", b: "2" };
    const holder = (name: string) => ({ name, empty: true, oldest: () => keys[name] });
    const budget = createMessageBudget<ReturnType<typeof holder>>(1);
    const back = holder("a");
    budget.queue(back);
    budget.queue(holder("b"));
    keys.a = undefined;
    expect(budget.next()?.name).toBe("b");
    keys.a = "3";
    budget.queue(back);
    budget.prune();
    expect(budget.next()?.name).toBe("b");
    keys.b = undefined;
    expect(budget.next()?.name).toBe("a");

    // A space without messages must not stay in memory until the budget is full.
    const refs = Array.from({ length: 20 }, (_, index) => {
      const gone = holder(`gone-${index}`);
      keys[gone.name] = "4";
      budget.queue(gone);
      keys[gone.name] = undefined;
      return new WeakRef(gone);
    });
    budget.prune();
    return new Promise<void>((resolve) => setTimeout(resolve, 5)).then(() => {
      collect();
      expect(refs.filter((ref) => ref.deref()).length).toBeLessThan(3);
      expect(budget.next()?.name).toBe("a");
    });
  });
});
