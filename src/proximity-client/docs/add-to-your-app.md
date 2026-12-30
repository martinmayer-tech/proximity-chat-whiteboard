---
title: "Add proximity chat to your app"
summary: "How an app in another repository installs proximity-client, gets tickets from its backend, and allows the service in its policy."
---
# Add proximity chat to your app

The package carries the MIT licence of this repository. The file holds a copy of the `LICENSE`.

This page is for the developer of such an app in another repository. Your app needs a running proximity service, Keycloak for sign-in, and a backend. The checks of this package use TypeScript 6.0, Vite 8, and React 19.

## 1. Get the file and install it

1. In a clone of the proximity repository, run `pnpm install`, then this command. It prints the path of `proximity-client-{version}.tgz`.

   ```sh
   pnpm --filter proximity-client run package
   ```

   Without a build, download the artifact `proximity-client-package` from a run of App CI instead. GitHub keeps it for 30 days, as a zip that holds the file.

2. Copy the file into your repository, for example into `vendor/`, and commit it.
3. Name it in the `package.json` of your page. The path starts at that `package.json`. Then run `npm install`, `pnpm install`, or `yarn install`.

   ```json
   "dependencies": { "proximity-client": "file:../../vendor/proximity-client-{version}.tgz" }
   ```

A Dockerfile must copy the folder of the file, here `vendor/`, before the install step. Otherwise the install fails. The package brings its types and `livekit-client`, which the page loads only on the first voice join.

## 2. Tell Keycloak and the service about your app

1. On the client of your page, add an **Audience** mapper with the custom audience `proximity-chat`, for the access token only.
2. Create a confidential client for your backend. Turn on **Service accounts roles**, turn off each other flow, and add the same mapper.
3. Add your app to the service's `apps.json`, and restart the service. `src/proximity-server/docs/interface-contract.md` explains each field.

   ```json
   "your-app": {
     "clientId": "your-page",
     "backendClientId": "your-backend",
     "origins": ["https://app.example.com"],
     "distances": { "reference": 300, "fadeStart": 1500, "silence": 2000, "close": 2400 }
   }
   ```

   The distances use the units of your page, such as pixels.

## 3. Give out tickets from your backend

A ticket admits one person to one space, once, within 60 seconds. Keep the client secret in the environment of the backend, never in the page.

```ts
const { PROXIMITY_URL, TOKEN_URL, CLIENT_ID, CLIENT_SECRET } = process.env as Record<string, string>;
let held: { token: Promise<string>; until: number } | undefined;

async function askToken(): Promise<string> {
  const body = new URLSearchParams({ grant_type: "client_credentials", client_id: CLIENT_ID!, client_secret: CLIENT_SECRET! });
  const response = await fetch(TOKEN_URL!, { method: "POST", body, redirect: "error", signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`Keycloak answered ${response.status}`);
  const answer = (await response.json()) as { access_token: string; expires_in: number };
  // Renew early, so a token never ends on its way.
  held!.until = Date.now() + (answer.expires_in - 30) * 1000;
  return answer.access_token;
}

/** Calls that come together share one token request. A failed request is not kept. */
function token(): Promise<string> {
  if (!held || Date.now() >= held.until) {
    held = { token: Promise.resolve(""), until: Infinity };
    held.token = askToken();
    held.token.catch(() => (held = undefined));
  }
  return held.token;
}

async function call(method: string, path: string, body?: unknown): Promise<Response> {
  const response = await fetch(`${PROXIMITY_URL}/api/v1/spaces/${path}`, {
    method,
    redirect: "error",
    headers: { Authorization: `Bearer ${await token()}`, "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`The proximity service answered ${response.status}`);
  return response;
}

export async function ticketFor(space: string, userId: string): Promise<{ ticket: string; expiresAt: string }> {
  const response = await call("POST", `${encodeURIComponent(space)}/tickets`, { userId });
  return (await response.json()) as { ticket: string; expiresAt: string };
}

export async function removeFrom(space: string, userId: string): Promise<void> {
  await call("DELETE", `${encodeURIComponent(space)}/people/${encodeURIComponent(userId)}`);
}
```

- Add a route to your backend that checks the person's sign-in and their right to the space, then answers with `ticketFor`. Take `userId` from the `sub` claim of the checked token, never from the request.
- Call `removeFrom` when a person loses that right. It closes their connection and ends their voice. Try again after a failure, because the person stays in until it works.
- A space name holds up to 128 letters, digits, and `. _ : -`, and starts with a letter or digit.

## 4. Join from the page

```ts
import { joinSpace } from "proximity-client";

const chat = await joinSpace({
  url: "https://chat.example.com",
  space: "floor-2",
  // Returns a current access token of your sign-in library.
  accessToken: () => currentAccessToken(),
  // Asks the route of step 3, and returns the `ticket` of its answer.
  ticket: () => ticketFromYourBackend("floor-2"),
});
```

[Getting started](getting-started.md) explains moves, voice, messages, events, and errors.

## 5. Allow the service in your policy

If your page sends a Content-Security-Policy, add three addresses to `connect-src`: the service, and the media server twice.

```text
connect-src 'self' wss://chat.example.com wss://media.example.com https://media.example.com
```

If it sends a `Permissions-Policy`, keep `microphone=(self)`.

## 6. Update

1. Read the entries in `plan/changelog/` of the proximity repository since your version. The version of the file equals the version of the service.
   Compare the `**Contract:**` line of the newest entry with `proximityContract` in the `package.json` of your installed SDK. A new major version means that your app needs a change. `contract/README.md` explains the numbers.
2. Build the new file, copy it in, and delete the old one.
3. Change the name in `package.json`, install, and commit the lockfile too. Never put new content under an old file name, because the lockfile holds a checksum.
4. Update the service first, then your app.

## Event Storming

- Name the file in `src/canvas-web/package.json`. Copy `vendor/` in the Dockerfiles of both `canvas-web` and `sync-server`, because they share one lockfile.
- For step 2, keep the audience and the client `event-storming-backend` in its own realm file and script, so a rebuild brings them back. `deploy/shared-server/how-it-works.md` of this repository explains how.
- The entry `event-storming` in `deploy/shared-server/apps.example.json` has its client ids and distances.
- For step 5, set `VITE_CONNECT_ORIGINS` in `deploy/server/.env`, with `https://` and `wss://` for both hosts.
- `deploy/shared-server/event-storming.md` lists each edit on the server.
