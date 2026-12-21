import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import type { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
import { createBoardClient } from "./board-client.ts";
import { ConfigError, readConfig } from "./config.ts";
import { createBoardMcpServer, createCallTracker, SERVER_NAME } from "./tools.ts";

/** What run needs from the process. Tests pass fakes. */
export interface RunDeps {
  env: Record<string, string | undefined>;
  stdin: { on(event: "end", listener: () => void): unknown };
  stderr: { write(s: string): unknown };
  stdout: { write(s: string, cb: () => void): unknown };
  transport: Transport;
  exit: (code: number) => void;
  fetch?: typeof fetch;
}

/** Starts the server. It catches every error, logs it, and exits 1. */
export async function run(deps: RunDeps): Promise<void> {
  // stdout carries the MCP protocol, so every log line goes to stderr. No line holds the token (ADR-0024).
  const log = (message: string): void => {
    deps.stderr.write(`${SERVER_NAME}: ${message}\n`);
  };
  try {
    const config = readConfig(deps.env);
    const calls = createCallTracker();
    const options = deps.fetch === undefined ? config : { ...config, fetch: deps.fetch };
    const server = createBoardMcpServer(createBoardClient(options), calls);
    await server.connect(deps.transport);
    log(`ready, board API at ${new URL(config.baseUrl).origin}`);
    // A host closes stdin after its last call, so each running call still gets its reply (ADR-0034).
    deps.stdin.on("end", () => {
      void calls
        .idle()
        .then(() => new Promise((resolve) => setImmediate(resolve)))
        .then(() => server.close())
        .then(() => deps.stdout.write("", () => deps.exit(0)));
    });
  } catch (error: unknown) {
    log(error instanceof ConfigError ? error.message : "failed to start");
    deps.exit(1);
  }
}

/** True when node ran this file, through a symlink or not. */
function isEntryPoint(): boolean {
  const started = process.argv[1];
  if (!started) return false;
  try {
    return realpathSync(started) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

// Start only when run as the entry point. An import in a test starts nothing.
if (isEntryPoint()) {
  void run({
    env: process.env,
    stdin: process.stdin,
    stderr: process.stderr,
    stdout: process.stdout,
    transport: new StdioServerTransport(),
    exit: (code) => process.exit(code),
  });
}
