import { WebSocketStatus } from "@hocuspocus/provider";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TokenApiError } from "./agent-tokens.ts";
import { joinFailure, keepsOff, RefusedPage } from "./RefusedPage.tsx";
import { connectionNotice, createRefusal, signsOut } from "./notices.ts";

const page = (reason: string) => renderToStaticMarkup(createElement(RefusedPage, { reason, onNewBoard: () => undefined }));

describe("req-004-member-page: the page for a refused person", () => {
  it("AC-2: names the reason and offers a new board", () => {
    const html = page("not-a-member");
    expect(html).toContain('data-testid="refused-page"');
    expect(html).toContain("You are not a member of this board. Ask its owner for an invite link.");
    expect(html).toContain("Start a new board");
  });

  it("AC-2: an account at its limit gets no button for one more", () => {
    const html = page("too-many-boards");
    expect(html).toContain("You own 200 boards, which is the limit.");
    expect(html).not.toContain("Start a new board");
  });

  it("AC-1: a failed invite names its own reason", () => {
    expect(page("invite-invalid")).toContain("This invite link was used, cancelled, or is out of date. Ask the owner for a new one.");
    expect(page("board-full")).toContain("This board has 100 members, which is the limit. Ask its owner to make room, then for a new invite link.");
    expect(page("offline")).toContain("The page can&#x27;t check your invite right now. Reload the page to try again.");
    expect(page("<b>x</b>")).toContain("You can&#x27;t open this board.");
    expect(page("<b>x</b>")).not.toContain("<b>");
  });

  it("only a refusal about membership hides the board", () => {
    expect(["not-a-member", "too-many-boards"].map(keepsOff)).toEqual([true, true]);
    expect([null, "unauthorised", "board-too-large", "auth-unavailable"].map(keepsOff)).toEqual([false, false, false, false]);
  });

  it("a server refusal of the invite keeps its code, and an outage reads as offline", () => {
    expect(joinFailure(new TokenApiError("invite-invalid"))).toBe("invite-invalid");
    expect(joinFailure(new TokenApiError("board-full"))).toBe("board-full");
    expect(joinFailure(new TokenApiError("auth-unavailable"))).toBe("offline");
    expect(joinFailure(new TypeError("Failed to fetch"))).toBe("offline");
  });

  it("AC-3: a removal while the board is open counts as a refusal and keeps the sign-in", () => {
    for (const reason of ["not-a-member", "auth-unavailable"]) {
      const refusal = createRefusal();
      const heard = vi.fn();
      refusal.subscribe(heard);
      refusal.onClose({ event: { reason } });
      expect(refusal.reason()).toBe(reason);
      expect(heard).toHaveBeenCalledTimes(1);
      expect(signsOut(reason)).toBe(false);
    }
    expect(connectionNotice(WebSocketStatus.Connected, "auth-unavailable", "x")?.text).toContain("can't check sign-ins right now");
  });
});
