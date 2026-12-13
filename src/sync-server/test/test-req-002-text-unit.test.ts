import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

/** The `text` line of one schema in `openapi.yaml`. */
function textLine(schema: string): string {
  const spec = readFileSync(new URL("../docs/openapi.yaml", import.meta.url), "utf8");
  const start = spec.indexOf(`    ${schema}:\n`);
  expect(start).toBeGreaterThan(-1);
  const rest = spec.slice(start + schema.length + 6);
  const end = rest.search(/\n {4}\S/);
  const block = end === -1 ? rest : rest.slice(0, end);
  return block.split("\n").find((line) => line.trim().startsWith("text:")) ?? "";
}

describe("req-002-text-unit: note text counts UTF-16 code units", () => {
  it("AC-1: the spec names the unit on NewNote.text and NoteChange.text", () => {
    for (const schema of ["NewNote", "NoteChange"]) {
      const line = textLine(schema);
      expect(line).toContain("maxLength: 2000");
      expect(line).toContain("UTF-16 code units");
    }
  });

  it("AC-2: the server takes 1,000 emoji and refuses 1,001", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const { token } = await harness.issue(ada, "write");
    const add = (text: string) =>
      fetch(`${harness?.base}/api/v1/boards/alpha/notes`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ x: 0, y: 0, text }),
      });
    expect((await add("😀".repeat(1000))).status).toBe(201);
    expect((await add("😀".repeat(1001))).status).toBe(400);
  });
});
