import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const guide = () => read("../docs/add-to-your-app.md");
const spec = read("../../proximity-server/docs/openapi.yaml");

/** The block below a line that starts with `head`, up to the next line of the same depth or less. */
function block(text: string, head: string): string {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => line.trimStart().startsWith(head));
  if (start < 0) return "";
  const depth = (line: string) => line.length - line.trimStart().length;
  const end = lines.findIndex((line, index) => index > start && line.trim() !== "" && depth(line) <= depth(lines[start]!));
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n");
}

/** The field names of the first `properties` block of a part of the specification. */
const fields = (part: string) => [...block(part, "properties:").matchAll(/^\s+(\w+): \{/gm)].map((match) => match[1]!).sort();
const list = (text: string) => text.split(/[,;]/).map((name) => name.replace(/:.*/s, "").trim()).filter(Boolean).sort();

/** The calls of the backend example, as `POST /api/v1/spaces/{space}/tickets`. */
function calls(): { method: string; path: string; body: string[] }[] {
  const base = /`\$\{PROXIMITY_URL\}(\/[^`$]*)\$\{path\}`/.exec(guide())?.[1] ?? "";
  return [...guide().matchAll(/\bcall\("([A-Z]+)", `([^`]+)`(?:, \{([^}]*)\})?\)/g)].map(([, method = "", path = "", body = ""]) => ({
    method,
    path: base + path.replace(/\$\{encodeURIComponent\((\w+)\)\}/g, "{$1}"),
    body: list(body),
  }));
}

describe("req-002-app-guide: the calls of the guide", () => {
  it("AC-1: each route and method of the guide exists in the specification", () => {
    expect(calls().map(({ method, path }) => `${method} ${path}`)).toEqual(["POST /api/v1/spaces/{space}/tickets", "DELETE /api/v1/spaces/{space}/people/{userId}"]);
    for (const { method, path } of calls()) expect(block(block(spec, `${path}:`), `${method.toLowerCase()}:`), `${method} ${path}`).toContain("operationId:");
  });

  it("AC-1: each call sends the fields that the specification names, and no other", () => {
    expect(calls()).toHaveLength(2);
    for (const { method, path, body } of calls()) {
      const request = block(block(block(spec, `${path}:`), `${method.toLowerCase()}:`), "requestBody:");
      expect(body, `${method} ${path}`).toEqual(fields(request));
    }
  });

  it("AC-1: the ticket answer has the fields of the specification", () => {
    const answer = /ticketFor\([^)]*\): Promise<\{([^}]*)\}>/.exec(guide())?.[1] ?? "";
    const created = block(block(block(spec, "/api/v1/spaces/{space}/tickets:"), "post:"), '"201":');
    expect(fields(created)).toEqual(["expiresAt", "ticket"]);
    expect(list(answer)).toEqual(fields(created));
  });

  it("AC-1: the space names of the guide follow the pattern of the specification", () => {
    const pattern = /pattern: "([^"]+)"/.exec(block(spec, "Space:"))![1]!;
    const names = [...guide().matchAll(/space: "([^"]+)"/g)].map((match) => match[1]!);
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(name).toMatch(new RegExp(pattern));
  });
});
