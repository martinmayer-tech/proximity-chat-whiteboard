import { describe, expect, it } from "vitest";
import { boardNameFromHash, inviteFromHash, inviteLink, newBoardHash } from "./board-name.ts";

const CODE = "Ab-_".repeat(10) + "xyz";

describe("req-004-member-page: invite links", () => {
  it("AC-1: a link carries the board and its code in the fragment, and the page reads both back", () => {
    const link = inviteLink("https://board.test/app/?x=1#other", "board:team-a", CODE);
    expect(link).toBe(`https://board.test/app/#team-a?invite=${CODE}`);
    const { hash, search } = new URL(link);
    expect(search).toBe("");
    expect(boardNameFromHash(hash)).toBe("board:team-a");
    expect(inviteFromHash(hash)).toBe(CODE);
  });

  it("AC-1: anything but a whole code after a valid board counts as no invite", () => {
    for (const hash of [
      "",
      "#team-a",
      "#team-a?invite=",
      `#team-a?invite=${CODE}x`,
      `#team-a?invite=${CODE.slice(1)}`,
      `#team-a?invite=${CODE}&more=1`,
      `#team-a?invite=${"<".repeat(43)}`,
      `#bad id?invite=${CODE}`,
      `#?invite=${CODE}`,
      `x#team-a?invite=${CODE}`,
    ]) {
      expect(inviteFromHash(hash), hash).toBeNull();
    }
    expect(boardNameFromHash("#Team-A?invite=broken")).toBe("board:team-a");
  });

  it("AC-2: a new board gets a random name that nobody can guess", () => {
    const hash = newBoardHash();
    expect(hash).toMatch(/^#board-[0-9a-f]{16}$/);
    expect(boardNameFromHash(hash)).toBe(`board:${hash.slice(1)}`);
    expect(newBoardHash()).not.toBe(hash);
  });
});
