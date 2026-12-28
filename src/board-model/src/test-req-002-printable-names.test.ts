import { describe, expect, it } from "vitest";
import { colourForUser, readPresence, stampPresence, visibleName } from "./index.ts";

describe("req-002-printable-names: presence names show only visible text", () => {
  it("AC-1: the server stamp drops bidirectional overrides and other format characters", () => {
    const stamped = stampPresence({ cursor: null }, { id: "user-ada", name: "Ada\u202Egnp.exe\u200B" });
    expect(stamped?.user.name).toBe("Adagnp.exe");
  });

  it("AC-2: the page read drops control, separator, and lone surrogate characters", () => {
    const state = { user: { id: "user-bo", name: "B\u0000o\u2028\u2029\uD800!", colour: colourForUser("user-bo") }, cursor: null };
    expect(readPresence(state)?.user.name).toBe("Bo!");
  });

  it("AC-2: visible letters, emoji, and spaces stay", () => {
    const stamped = stampPresence({ cursor: null }, { id: "user-cy", name: "Cy L\u00EA \uD83C\uDFA7" });
    expect(stamped?.user.name).toBe("Cy L\u00EA \uD83C\uDFA7");
  });

  it("AC-1: the length cap applies after the clean, so hidden characters can't push letters out", () => {
    const stamped = stampPresence({ cursor: null }, { id: "user-di", name: "\u200B".repeat(64) + "Di" });
    expect(stamped?.user.name).toBe("Di");
  });

  it("req-002: visibleName cleans a name from another service in the same way", () => {
    expect(visibleName("Ada\u202Egnp.exe\u200B")).toBe("Adagnp.exe");
    expect(visibleName("\u200B".repeat(64) + "x".repeat(65))).toBe("x".repeat(64));
    expect(visibleName("x".repeat(63) + "\uD83C\uDFA7")).toBe("x".repeat(63));
  });
});
