import { describe, expect, it } from "vitest";
import { ConfigError, readConfig } from "../src/config.ts";

// A token-shaped value made at run time. It signs nothing.
const TOKEN = ["a", "b", "c"].map((part) => part.repeat(8)).join(".");

function failure(url: string): ConfigError {
  try {
    readConfig({ AGENT_TOKEN: TOKEN, BOARD_API_URL: url });
  } catch (error) {
    expect(error).toBeInstanceOf(ConfigError);
    return error as ConfigError;
  }
  throw new Error(`readConfig accepted ${url}`);
}

describe("req-004-mcp-url-rules: BOARD_API_URL holds a plain base URL", () => {
  it("AC-1: a query or a fragment gets refused", () => {
    for (const url of ["https://boards.example.com/?x=1", "https://boards.example.com#top", "https://boards.example.com/?"]) {
      expect(failure(url).message, url).toContain("BOARD_API_URL");
    }
  });

  it("AC-2: credentials get refused and stay out of the message", () => {
    for (const url of ["https://user:secret@boards.example.com", "https://user@boards.example.com"]) {
      const { message } = failure(url);
      expect(message).toContain("BOARD_API_URL");
      expect(message).not.toContain("user");
      expect(message).not.toContain("secret");
    }
  });

  it("AC-3: a path prefix still works", () => {
    expect(readConfig({ AGENT_TOKEN: TOKEN, BOARD_API_URL: "https://boards.example.com/prefix/" }).baseUrl).toBe(
      "https://boards.example.com/prefix",
    );
  });
});
