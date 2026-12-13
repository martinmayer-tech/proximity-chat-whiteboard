import { randomUUID } from "node:crypto";
import { SignJWT } from "jose";
import { afterEach, describe, expect, it } from "vitest";
import { AGENT_TOKEN_AUDIENCE, AGENT_TOKEN_ISSUER, verifyAgentToken } from "../src/agent-tokens.ts";
import { Unauthorised } from "../src/auth.ts";
import { startAgentHarness, type AgentHarness } from "./agent-harness.ts";
import { testSecret } from "./person-tokens.ts";

let harness: AgentHarness | undefined;

afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

describe("req-002-required-expiry: every token carries an expiry", () => {
  it("AC-1: a person token with no exp gets unauthorised", async () => {
    harness = await startAgentHarness();
    const endless = await harness.issuer.token("user-ada", null);
    const reason = await harness.join("alpha", endless).then(
      () => "joined",
      (err: Error) => err.message,
    );
    expect(reason).toBe("unauthorised");
  });

  it("AC-2: an agent token with no exp fails its check", async () => {
    const secret = testSecret();
    const endless = await new SignJWT({ boards: ["alpha"], access: "write" })
      .setProtectedHeader({ alg: "HS256" })
      .setJti(randomUUID())
      .setSubject("user-ada")
      .setIssuer(AGENT_TOKEN_ISSUER)
      .setAudience(AGENT_TOKEN_AUDIENCE)
      .setIssuedAt()
      .sign(new TextEncoder().encode(secret));
    await expect(verifyAgentToken(secret, endless)).rejects.toBeInstanceOf(Unauthorised);
  });
});
