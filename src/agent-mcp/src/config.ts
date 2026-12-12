import * as z from "zod";

/** The two settings that agent-mcp reads from its environment (ADR-0024). */
export interface AgentMcpConfig {
  baseUrl: string;
  token: string;
}

/** A settings problem. The message names the setting and never holds its value. */
export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

const LOOPBACK = new Set(["127.0.0.1", "localhost", "[::1]"]);
const TOKEN_SHAPE = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

const token = z.string().min(1).max(4096).regex(TOKEN_SHAPE);
// A base URL takes no query, fragment, or credentials, so each tool path joins it cleanly.
const baseUrl = z.url({ protocol: /^https?$/ }).refine((value) => {
  const url = new URL(value);
  const plain = !/[?#]/.test(value) && url.username === "" && url.password === "";
  return plain && (url.protocol === "https:" || LOOPBACK.has(url.hostname));
});

/** Reads BOARD_API_URL and AGENT_TOKEN. Plain HTTP passes only for a loopback host. */
export function readConfig(env: Record<string, string | undefined>): AgentMcpConfig {
  if (!token.safeParse(env.AGENT_TOKEN).success) {
    throw new ConfigError("AGENT_TOKEN must hold an agent token from the board's token page");
  }
  const parsed = baseUrl.safeParse(env.BOARD_API_URL);
  if (!parsed.success) {
    throw new ConfigError("BOARD_API_URL must be an https URL, or http to a loopback host, with no query, fragment, or credentials");
  }
  return { baseUrl: parsed.data.replace(/\/+$/, ""), token: env.AGENT_TOKEN as string };
}
