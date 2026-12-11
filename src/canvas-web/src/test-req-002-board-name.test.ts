import { describe, expect, it } from "vitest";
import { boardNameFromHash } from "./board-name.ts";

describe("req-002-sync-server: board name from the location hash", () => {
  it("maps #team-a to board:team-a", () => {
    expect(boardNameFromHash("#team-a")).toBe("board:team-a");
  });

  it("defaults an empty hash to board:lobby", () => {
    expect(boardNameFromHash("")).toBe("board:lobby");
    expect(boardNameFromHash("#")).toBe("board:lobby");
  });

  it("lowercases the input", () => {
    expect(boardNameFromHash("#Team-A")).toBe("board:team-a");
  });

  it("defaults an invalid id to board:lobby", () => {
    expect(boardNameFromHash("#bad id")).toBe("board:lobby");
    expect(boardNameFromHash("#a/b")).toBe("board:lobby");
    expect(boardNameFromHash("#under_score")).toBe("board:lobby");
    expect(boardNameFromHash("#" + "a".repeat(65))).toBe("board:lobby");
  });

  it("accepts a 64 character id", () => {
    const id = "a".repeat(64);
    expect(boardNameFromHash("#" + id)).toBe(`board:${id}`);
  });
});
