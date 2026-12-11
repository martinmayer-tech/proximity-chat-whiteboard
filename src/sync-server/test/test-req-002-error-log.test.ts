import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const MAIN = fileURLToPath(new URL("../src/main.ts", import.meta.url));

describe("req-002-sync-server: error log", () => {
  it("logs one JSON error line and exits non-zero when the port is taken", async () => {
    const blocker = createServer();
    await new Promise<void>((resolve) => blocker.listen(0, "0.0.0.0", resolve));
    const address = blocker.address();
    if (address === null || typeof address === "string") throw new Error("no port");

    const child = spawn(process.execPath, ["--experimental-strip-types", MAIN], {
      env: { ...process.env, PORT: String(address.port), AUTH_DISABLED: "true" },
    });
    let output = "";
    child.stdout.on("data", (chunk: Buffer) => (output += chunk.toString()));
    const code = await new Promise<number | null>((resolve) => child.on("exit", resolve));
    blocker.close();

    const lines = output.trim().split("\n").map((line) => JSON.parse(line) as { level: number; msg: string });
    expect(code).not.toBe(0);
    expect(lines.some((line) => line.level === 50 && line.msg === "error")).toBe(true);
  }, 15_000);
});
