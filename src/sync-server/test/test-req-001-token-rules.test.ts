import { randomBytes } from "node:crypto";
import { generateKeyPair, SignJWT } from "jose";
import { describe, expect, it } from "vitest";
import { Unauthorised } from "../src/auth.ts";
import {
  allowsBoard,
  isAgentToken,
  newTokenRecord,
  signAgentToken,
  tokenRequest,
  verifyAgentToken,
} from "../src/agent-tokens.ts";

// Each run makes its own secrets, so no secret lives in the repository.
const secret = randomBytes(32).toString("base64url");
const otherSecret = randomBytes(32).toString("base64url");
const valid = { name: "Research agent", boards: ["alpha"], access: "write" };

describe("req-001-token-rules: agent token rules", () => {
  it("AC-1: the request rules refuse bad input and default the expiry to 30 days", () => {
    const bad = [
      { ...valid, name: " " },
      { ...valid, boards: Array.from({ length: 21 }, (_, i) => `b${i}`) },
      { ...valid, boards: ["Alpha"] },
      { ...valid, access: "admin" },
      { ...valid, expiresInDays: 91 },
      { ...valid, boards: ["alpha", "alpha"] },
      { ...valid, extra: true },
    ];
    for (const body of bad) expect(tokenRequest.safeParse(body).success, JSON.stringify(body)).toBe(false);
    expect(tokenRequest.parse(valid)).toEqual({ ...valid, expiresInDays: 30 });
  });

  it("AC-2: a signed token verifies with its secret only, and only before it expires", async () => {
    const record = newTokenRecord("user-ada", tokenRequest.parse(valid));
    const token = await signAgentToken(secret, record);
    await expect(verifyAgentToken(secret, token)).resolves.toEqual({
      tokenId: record.id,
      ownerId: "user-ada",
      boards: ["alpha"],
      access: "write",
    });
    await expect(verifyAgentToken(otherSecret, token)).rejects.toBeInstanceOf(Unauthorised);

    const old = newTokenRecord("user-ada", tokenRequest.parse(valid), new Date(Date.now() - 31 * 86_400_000));
    await expect(verifyAgentToken(secret, await signAgentToken(secret, old))).rejects.toBeInstanceOf(Unauthorised);
    await expect(verifyAgentToken(secret, "not-a-token")).rejects.toBeInstanceOf(Unauthorised);
  });

  it("AC-3: a grant allows only its boards, and only an HS256 token counts as an agent token", async () => {
    const grant = { tokenId: "id", ownerId: "user-ada", boards: ["alpha"], access: "read" as const };
    expect(allowsBoard(grant, "board:alpha")).toBe(true);
    expect(allowsBoard(grant, "board:beta")).toBe(false);
    expect(allowsBoard(grant, "alpha")).toBe(false);

    const agentToken = await signAgentToken(secret, newTokenRecord("user-ada", tokenRequest.parse(valid)));
    const { privateKey } = await generateKeyPair("RS256");
    const personToken = await new SignJWT({}).setProtectedHeader({ alg: "RS256" }).setSubject("ada").sign(privateKey);
    expect(isAgentToken(agentToken)).toBe(true);
    expect(isAgentToken(personToken)).toBe(false);
    expect(isAgentToken(undefined)).toBe(false);
    expect(isAgentToken("garbage")).toBe(false);
  });
});
