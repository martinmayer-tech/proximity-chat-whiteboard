import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TokenApiError } from "./agent-tokens.ts";
import { createMemberClient, type BoardMember } from "./board-members.ts";
import { MemberList } from "./MembersPanel.tsx";

type Call = { url: string; method: string; headers: Record<string, string>; body?: string };

function fakeFetch(answers: Response[]) {
  const calls: Call[] = [];
  const fetchFn = (url: string, init: RequestInit = {}) => {
    calls.push({ url, method: init.method ?? "GET", headers: init.headers as Record<string, string>, body: init.body as string | undefined });
    const answer = answers.shift();
    return answer ? Promise.resolve(answer) : Promise.reject(new Error("no answer"));
  };
  return { calls, fetchFn };
}

const ada: BoardMember = { userId: "ada", name: "Ada", role: "owner", addedAt: "2026-12-28T00:00:00.000Z" };
const grace: BoardMember = { userId: "auth0|x/y", name: "", role: "member", addedAt: "2026-12-28T00:00:00.000Z" };

describe("req-004-member-page: the member routes", () => {
  it("AC-3: calls each route of the board with the bearer, and names a refusal", async () => {
    const { calls, fetchFn } = fakeFetch([
      Response.json({ role: "owner", members: [ada] }),
      Response.json({ code: "c", expiresAt: "e" }, { status: 201 }),
      new Response(null, { status: 204 }),
      Response.json({ role: "member" }),
      new Response(null, { status: 204 }),
      Response.json({ error: "not-owner" }, { status: 403 }),
    ]);
    const client = createMemberClient("http://sync.test:1234", "board:team-a", () => Promise.resolve("person"), fetchFn);
    expect(await client.list()).toEqual({ role: "owner", members: [ada] });
    expect(await client.invite()).toBe("c");
    await client.cancelInvites();
    await client.join("code");
    await client.remove("auth0|x/y");
    await expect(client.invite()).rejects.toEqual(new TokenApiError("not-owner"));
    const base = "http://sync.test:1234/api/v1/boards/team-a";
    expect(calls.map((c) => `${c.method} ${c.url}`)).toEqual([
      `GET ${base}/members`,
      `POST ${base}/invites`,
      `DELETE ${base}/invites`,
      `POST ${base}/members`,
      `DELETE ${base}/members/auth0%7Cx%2Fy`,
      `POST ${base}/invites`,
    ]);
    expect(calls.every((c) => c.headers["Authorization"] === "Bearer person")).toBe(true);
    expect(JSON.parse(calls[3]?.body ?? "{}")).toEqual({ invite: "code" });
  });

  it("AC-3: only the owner sees a Remove button, and never for themselves", () => {
    const list = (role: "owner" | "member") =>
      renderToStaticMarkup(createElement(MemberList, { role, members: [ada, grace], onRemove: () => undefined }));
    expect(list("owner").match(/Remove/g)).toHaveLength(1);
    expect(list("owner")).toContain("Ada (owner)");
    // An account with no visible name still needs a label.
    expect(list("owner")).toContain("auth0|x/y");
    expect(list("member")).not.toContain("Remove");
  });
});
