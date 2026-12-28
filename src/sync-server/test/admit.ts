import { decodeJwt } from "jose";
import { hashInvite, newInviteCode, type MembershipStore } from "../src/membership.ts";

/** Makes the person a member of the board, or its owner when it has none, as an invite does. */
export async function admit(members: MembershipStore, personToken: string, board = "alpha"): Promise<void> {
  const userId = decodeJwt(personToken).sub ?? "";
  const who = { userId, name: userId };
  const name = `board:${board}`;
  if ((await members.open(name, who)) !== "not-a-member") return;
  const hash = hashInvite(newInviteCode());
  await members.createInvite(name, hash, new Date(Date.now() + 60_000));
  await members.acceptInvite(name, hash, who);
}
