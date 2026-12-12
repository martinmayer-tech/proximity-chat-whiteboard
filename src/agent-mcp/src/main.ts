import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createBoardClient } from "./board-client.ts";
import { ConfigError, readConfig } from "./config.ts";
import { createBoardMcpServer, createCallTracker, SERVER_NAME } from "./tools.ts";

// stdout carries the MCP protocol, so every log line goes to stderr. No line holds the token (ADR-0024).
function log(message: string): void {
  process.stderr.write(`${SERVER_NAME}: ${message}\n`);
}

async function main(): Promise<void> {
  const config = readConfig(process.env);
  const calls = createCallTracker();
  const server = createBoardMcpServer(createBoardClient(config), calls);
  await server.connect(new StdioServerTransport());
  log(`ready, board API at ${new URL(config.baseUrl).origin}`);
  // A host closes stdin after its last call, so each running call still gets its reply (ADR-0034).
  process.stdin.on("end", () => {
    void calls
      .idle()
      .then(() => new Promise((resolve) => setImmediate(resolve)))
      .then(() => server.close())
      .then(() => process.stdout.write("", () => process.exit(0)));
  });
}

main().catch((error: unknown) => {
  log(error instanceof ConfigError ? error.message : "failed to start");
  process.exit(1);
});
