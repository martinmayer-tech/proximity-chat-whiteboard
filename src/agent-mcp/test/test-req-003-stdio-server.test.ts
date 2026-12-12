import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { afterEach, describe, expect, it } from "vitest";
import { startAgentHarness, type AgentHarness } from "../../sync-server/test/agent-harness.ts";

const MAIN = fileURLToPath(new URL("../src/main.ts", import.meta.url));
const NODE_ARGS = ["--experimental-strip-types", "--no-warnings", MAIN];

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

function settings(extra: Record<string, string>): Record<string, string> {
  return { PATH: process.env.PATH ?? "", ...extra };
}

interface RawRun {
  code: number | null;
  stdout: string;
  stderr: string;
}

/** Runs main.ts with raw JSON-RPC lines on stdin, so the test sees every byte on stdout and stderr. */
function runRaw(env: Record<string, string>, lines: unknown[], waitMs: number): Promise<RawRun> {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, NODE_ARGS, { env, stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("exit", (code) => resolve({ code, stdout, stderr }));
    for (const line of lines) child.stdin.write(`${JSON.stringify(line)}\n`);
    setTimeout(() => child.stdin.end(), waitMs);
  });
}

describe("req-003-stdio-server: the MCP server runs over stdio", () => {
  it("AC-1: an MCP client starts it and lists a board's notes", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    // Without a database the board lives only while someone holds it, so a person stays on it.
    await harness.join("alpha", ada);
    const { token } = await harness.issue(ada, "write");
    const seeded = await fetch(`${harness.base}/api/v1/boards/alpha/notes`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ x: 3, y: 4, text: "from stdio" }),
    });
    expect(seeded.status).toBe(201);

    const transport = new StdioClientTransport({
      command: process.execPath,
      args: NODE_ARGS,
      env: settings({ BOARD_API_URL: harness.base, AGENT_TOKEN: token }),
      stderr: "pipe",
    });
    const client = new Client({ name: "test-client", version: "0.0.0" });
    await client.connect(transport);
    try {
      expect(client.getServerVersion()?.name).toBe("agent-mcp");
      const names = (await client.listTools()).tools.map((tool) => tool.name).sort();
      expect(names).toEqual(["add_note", "delete_note", "list_notes", "update_note"]);
      const result = (await client.callTool({ name: "list_notes", arguments: { boardId: "alpha" } })) as {
        content: Array<{ text: string }>;
      };
      const notes = (JSON.parse(result.content[0]?.text ?? "{}") as { notes: Array<{ text: string }> }).notes;
      expect(notes.map((note) => note.text)).toEqual(["from stdio"]);
    } finally {
      await client.close();
    }
  });

  it("AC-2: a missing token stops the process with a message that names it", async () => {
    const run = await runRaw(settings({ BOARD_API_URL: "http://127.0.0.1:9" }), [], 2000);
    expect(run.code).not.toBe(0);
    expect(run.stderr).toContain("AGENT_TOKEN");
    expect(run.stdout).toBe("");
  });

  it("AC-3: a revoked token returns unauthorised, and no output holds the token", async () => {
    harness = await startAgentHarness();
    const ada = await harness.issuer.token("user-ada");
    const { id, token } = await harness.issue(ada, "write");
    expect(await harness.revoke(ada, id)).toBe(204);

    const run = await runRaw(
      settings({ BOARD_API_URL: harness.base, AGENT_TOKEN: token }),
      [
        {
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "raw", version: "0.0.0" } },
        },
        { jsonrpc: "2.0", method: "notifications/initialized" },
        { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "add_note", arguments: { boardId: "alpha", x: 0, y: 0 } } },
      ],
      1500,
    );
    const replies = run.stdout
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line) as { id?: number; result?: { isError?: boolean; content: Array<{ text: string }> } });
    const call = replies.find((reply) => reply.id === 2);
    expect(call?.result?.isError).toBe(true);
    expect(call?.result?.content[0]?.text).toContain("unauthorised");
    expect(run.stdout).not.toContain(token);
    expect(run.stderr).not.toContain(token);
    expect(run.stderr).toContain("agent-mcp");
  });
});
