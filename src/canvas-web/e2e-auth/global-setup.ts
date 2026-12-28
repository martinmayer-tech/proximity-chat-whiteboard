import { randomBytes, randomUUID } from "node:crypto";

/**
 * Access tokens live this long in the suite. The page renews 60 seconds before the expiry, so every
 * page renews early and one spec outlives a token (ADR-0092).
 */
export const TOKEN_LIFESPAN_SECONDS = 75;

// Creates thirteen test users in realm `whiteboard` with a random password. The realm file holds no users,
// so no password lives in the repo (ADR-0007). Workers read the values from the environment.
export default async function globalSetup(): Promise<void> {
  const keycloak = process.env.KEYCLOAK_URL ?? "http://localhost:8080";
  const adminPassword = process.env.KEYCLOAK_ADMIN_PASSWORD;
  if (!adminPassword) throw new Error("KEYCLOAK_ADMIN_PASSWORD must hold the Keycloak admin password");

  const tokenResponse = await fetch(`${keycloak}/realms/master/protocol/openid-connect/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "password", client_id: "admin-cli", username: "admin", password: adminPassword }),
  });
  if (!tokenResponse.ok) throw new Error(`admin sign-in failed with status ${tokenResponse.status}`);
  const { access_token: adminToken } = (await tokenResponse.json()) as { access_token: string };

  const shortened = await fetch(`${keycloak}/admin/realms/whiteboard`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ accessTokenLifespan: TOKEN_LIFESPAN_SECONDS }),
  });
  if (!shortened.ok) throw new Error(`token lifespan change failed with status ${shortened.status}`);

  const createUser = async (firstName: string): Promise<{ username: string; password: string }> => {
    const username = `e2e-${randomUUID().slice(0, 8)}`;
    const password = randomBytes(18).toString("base64url");
    const created = await fetch(`${keycloak}/admin/realms/whiteboard/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        username,
        email: `${username}@example.test`,
        emailVerified: true,
        firstName,
        lastName: "Tester",
        enabled: true,
        credentials: [{ type: "password", value: password, temporary: false }],
      }),
    });
    if (created.status !== 201) throw new Error(`user creation failed with status ${created.status}`);
    return { username, password };
  };
  const first = await createUser("Ada");
  const second = await createUser("Grace");
  const third = await createUser("Alan");
  // Each later test file signs in with its own users, so no account signs in from two workers (ADR-0063).
  const extra = [await createUser("Dana"), await createUser("Edsger"), await createUser("Barbara"), await createUser("Ken"), await createUser("Joan"), await createUser("Radia"), await createUser("Frances"), await createUser("Jean"), await createUser("Betty"), await createUser("Hedy")];
  process.env.E2E_USERNAME = first.username;
  process.env.E2E_PASSWORD = first.password;
  process.env.E2E_USERNAME_2 = second.username;
  process.env.E2E_PASSWORD_2 = second.password;
  process.env.E2E_USERNAME_3 = third.username;
  process.env.E2E_PASSWORD_3 = third.password;
  extra.forEach((made, index) => {
    process.env[`E2E_USERNAME_${index + 4}`] = made.username;
    process.env[`E2E_PASSWORD_${index + 4}`] = made.password;
  });
}
