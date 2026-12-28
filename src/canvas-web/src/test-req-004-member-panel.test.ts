import { beforeEach, describe, expect, it, vi } from "vitest";
import { TokenApiError } from "./agent-tokens.ts";
import type { BoardMember, BoardRole, MemberClient } from "./board-members.ts";
import { find, render, resetHooks } from "./hook-runtime.ts";
vi.mock("react", async () => (await import("./hook-runtime.ts")).fakeReact);

const address = { href: "", origin: "https://board.test", pathname: "/" };
vi.stubGlobal("location", address);
vi.stubGlobal("history", { replaceState: (_state: unknown, _title: string, url: string) => void (address.href = url) });
const { MembersPanel } = await import("./MembersPanel.tsx");
const { JoinBoard } = await import("./JoinBoard.tsx");

const CODE = "c".repeat(43);
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const ada: BoardMember = { userId: "ada", name: "Ada", role: "owner", addedAt: "x" };
const grace: BoardMember = { userId: "grace", name: "Grace", role: "member", addedAt: "x" };

beforeEach(() => {
  resetHooks();
  address.href = `https://board.test/#team-a?invite=${CODE}`;
});

function fakeClient(role: BoardRole = "owner") {
  let members = [ada, grace];
  const client = {
    list: vi.fn(() => Promise.resolve({ role, members })),
    invite: vi.fn(() => Promise.resolve(CODE)),
    cancelInvites: vi.fn(() => Promise.resolve()),
    join: vi.fn(() => Promise.resolve()),
    remove: vi.fn((userId: string) => {
      members = members.filter((member) => member.userId !== userId);
      return Promise.resolve();
    }),
  } satisfies MemberClient;
  return client;
}

/** Renders the panel, with a click on a button by its text. */
function openPanel(client: MemberClient) {
  const view = () => render(() => MembersPanel({ client, boardName: "board:team-a" }));
  view();
  return {
    list: () => find(view(), "MemberList")[0] as { members: BoardMember[]; onRemove: (userId: string) => void } | undefined,
    link: () => find(view(), "code")[0]?.children,
    alert: () => find(view(), "p").find((props) => props.role === "alert")?.children,
    buttons: () => find(view(), "button").map((props) => props.children),
    async click(text: string) {
      const button = find(view(), "button").find((props) => props.children === text);
      (button?.onClick as () => void)();
      await settle();
    },
  };
}

describe("req-004-member-page: the member panel", () => {
  it("AC-3: the owner creates a link, and a cancel takes it away", async () => {
    const client = fakeClient();
    const panel = openPanel(client);
    await settle();
    expect(panel.list()?.members).toEqual([ada, grace]);
    await panel.click("Create invite link");
    expect(panel.link()).toBe(`https://board.test/#team-a?invite=${CODE}`);
    await panel.click("Cancel open invites");
    expect(client.cancelInvites).toHaveBeenCalledTimes(1);
    expect(panel.link()).toBeUndefined();
  });

  it("AC-3: a removal refreshes the list and takes the voided link away", async () => {
    const client = fakeClient();
    const panel = openPanel(client);
    await settle();
    await panel.click("Create invite link");
    panel.list()?.onRemove("grace");
    await settle();
    expect(client.remove).toHaveBeenCalledWith("grace");
    expect(panel.list()?.members).toEqual([ada]);
    expect(panel.link()).toBeUndefined();
  });

  it("AC-3: a member sees the list and no owner button", async () => {
    const panel = openPanel(fakeClient("member"));
    await settle();
    expect(panel.list()?.members).toHaveLength(2);
    expect(panel.buttons()).toEqual([]);
  });

  it("a refusal shows its sentence, and the next success clears it", async () => {
    const client = fakeClient();
    client.invite.mockRejectedValueOnce(new TokenApiError("too-many-invites"));
    const panel = openPanel(client);
    await settle();
    await panel.click("Create invite link");
    expect(panel.alert()).toBe("This board has 20 open invites. Cancel them first.");
    expect(panel.link()).toBeUndefined();
    await panel.click("Create invite link");
    expect(panel.alert()).toBeUndefined();
  });

  it("a list that can't load shows why", async () => {
    const client = fakeClient();
    client.list.mockRejectedValueOnce(new TokenApiError("not-a-member"));
    const panel = openPanel(client);
    await settle();
    expect(panel.alert()).toBe("You are not a member of this board.");
    expect(panel.list()).toBeUndefined();
  });
});

describe("req-004-member-page: joining through an invite link", () => {
  function join(result: Promise<void>) {
    const client = { join: vi.fn(() => result) };
    const [onJoined, onNewBoard] = [vi.fn(), vi.fn()];
    const view = () => render(() => JoinBoard({ client, invite: CODE, onJoined, onNewBoard }));
    view();
    return { client, onJoined, reason: () => find([view()], "RefusedPage")[0]?.reason };
  }

  it("AC-1: a join takes the code out of the address, then opens the board", async () => {
    const page = join(Promise.resolve());
    expect(page.reason()).toBeUndefined();
    page.onJoined.mockImplementation(() => expect(address.href).toBe("https://board.test/#team-a"));
    await settle();
    expect(page.client.join).toHaveBeenCalledWith(CODE);
    expect(page.onJoined).toHaveBeenCalledTimes(1);
  });

  it("AC-1: a refused invite leaves the address too, and the page says why", async () => {
    const page = join(Promise.reject(new TokenApiError("invite-invalid")));
    await settle();
    expect(page.reason()).toBe("invite-invalid");
    expect(address.href).toBe("https://board.test/#team-a");
    expect(page.onJoined).not.toHaveBeenCalled();
  });

  it("AC-1: an outage keeps the code, so a reload tries again", async () => {
    const page = join(Promise.reject(new TypeError("Failed to fetch")));
    await settle();
    expect(page.reason()).toBe("offline");
    expect(address.href).toContain(CODE);
  });

  it("a page that moved on ignores a late answer", async () => {
    const page = join(Promise.resolve());
    resetHooks();
    await settle();
    expect(page.onJoined).not.toHaveBeenCalled();
    expect(address.href).toContain(CODE);
  });
});
