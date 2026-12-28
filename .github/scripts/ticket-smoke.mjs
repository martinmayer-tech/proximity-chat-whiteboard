// Runs inside the sync-server container of the Compose job, which has no scripts folder (ADR-0103).
// It uses the server's own client and settings against the real Keycloak and the real proximity service.
// Usage: docker compose exec -T sync-server node --experimental-strip-types --input-type=module - < this file
// Stdin has no path of its own, so Node resolves the import from the working directory of the container.
const { createProximityClient } = await import("./src/proximity.ts");

const { PROXIMITY_URL: url, PROXIMITY_CLIENT_ID: clientId, PROXIMITY_CLIENT_SECRET: clientSecret, OIDC_TOKEN_URL: tokenUrl } = process.env;
if (!url || !clientId || !clientSecret || !tokenUrl) throw new Error("the container lacks a setting of the proximity service");

// The client logs a step and a status, and never a token.
const faults = [];
const note = (fields) => faults.push(`${fields.step ?? "removal given up"} ${fields.reason ?? ""}`.trim());
const client = createProximityClient({ url, tokenUrl, clientId, clientSecret, logger: { warn: note, error: note } });

const space = "board:stack-smoke";
const issued = await client.ticket(space, "smoke").catch((error) => {
  throw new Error(`no ticket: ${error.message} (${faults.join(", ")})`);
});
if (!(Date.parse(issued.expiresAt) > Date.now())) throw new Error("the ticket has already expired");

client.remove(space, "smoke", () => Promise.resolve(false));
await client.close();
if (faults.length > 0) throw new Error(`the removal failed: ${faults.join(", ")}`);
console.log("sync-server got a ticket and ended a person's access");
