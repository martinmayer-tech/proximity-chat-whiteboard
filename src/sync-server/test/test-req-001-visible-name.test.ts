import { describe, expect, it } from "vitest";
import { tokenRequest } from "../src/agent-tokens.ts";

function request(name: string) {
  return tokenRequest.safeParse({ name, boards: ["team"], access: "read" });
}

describe("req-001-visible-name: token names show as written", () => {
  it("AC-1: hidden characters fail", () => {
    for (const name of ["evil‮txt", "a​b", "bot\uD800", "line break", "para break"]) {
      expect(request(name).success, JSON.stringify(name)).toBe(false);
    }
  });

  it("AC-2: visible names pass", () => {
    for (const name of ["Build bot", "Рабочий бот", "Bot 🤖"]) {
      expect(request(name).success, name).toBe(true);
    }
  });
});
