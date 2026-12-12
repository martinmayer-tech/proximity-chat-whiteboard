import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { rawServer, type RawServer } from "./raw-server.ts";

const MAIN = fileURLToPath(new URL("../src/main.ts", import.meta.url));
const TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ0ZXN0In0.c2lnbmF0dXJlLXBhcnQ";
let server: RawServer | undefined;

afterEach(async () => {
  await server?.close();
  server = undefined;
});

const line = (message: unknown) => `${JSON.stringify(message)}\n`;

describe("req-003-reply-before-exit: every call gets its reply", () => {
  it("AC-1: a running call gets its reply", async () => {
    server = await rawServer((_request, response) => {
      setTimeout(() => {
        response.writeHead(200, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ notes: [] }));
      }, 1000);
    });
    const child = spawn(process.execPath, ["--experimental-strip-types", "--no-warnings", MAIN], {
      env: { PATH: process.env.PATH ?? "", BOARD_API_URL: server.base, AGENT_TOKEN: TOKEN },
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    const exited = new Promise<number | null>((resolve) => child.on("exit", resolve));
    child.stdin.write(line({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } } }));
    child.stdin.write(line({ jsonrpc: "2.0", method: "notifications/initialized" }));
    child.stdin.write(line({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "list_notes", arguments: { boardId: "alpha" } } }));
    setTimeout(() => child.stdin.end(), 200);
    expect(await exited).toBe(0);
    const replies = stdout.split("\n").filter(Boolean).map((text) => JSON.parse(text) as { id?: number; result?: { content: Array<{ text: string }> } });
    const reply = replies.find((message) => message.id === 2);
    expect(reply?.result?.content[0]?.text).toBe(JSON.stringify({ notes: [] }));
  }, 15_000);
});
