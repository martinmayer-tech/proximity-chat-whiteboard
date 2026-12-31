---
title: "Proximity server interface contract"
summary: "Where the routes, the socket, and the settings of proximity-server are written down."
---
# Interface contract

- `contract/openapi.yaml` holds the HTTP routes.
- `contract/live-frames.yaml` holds the frames and close codes of the socket. `live-protocol.md` explains them.
- `contract/README.md` holds the rules for a change to either (ADR-0108).
- `src/proximity-model/src/protocol.ts` holds the types of the frames.

## Settings

| Variable | Meaning |
|---|---|
| `PORT`, `HOST` | Default 1300 and `127.0.0.1` |
| `OIDC_ISSUER` | Needed. The service has no mode without sign-in |
| `OIDC_AUDIENCE` | Default `proximity-chat` |
| `OIDC_JWKS_URL` | Default from the issuer |
| `APPS_FILE` | Needed. Path of the list of apps |
| `TRUST_PROXY` | `false` by default. Set `true` only behind a proxy that adds the client address to `X-Forwarded-For`. The service then takes the last entry to cap silent sockets, at 50 per client. Behind a proxy with `false`, all clients share one cap |
| `LIVEKIT_API_URL`, `LIVEKIT_PUBLIC_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | All four or none |

A bad setting stops the start. The log names the setting and never its value.

## Names

Others see the `name` claim of a person's token. Without one, they see `preferred_username`, and without that, the subject. The service skips a name that holds `@`, because it may be an email address.

## List of apps

`deploy/shared-server/apps.example.json` is a working example. Each key is an app id.

| Field | Meaning |
|---|---|
| `clientId` | Needed. The Keycloak client of the pages |
| `backendClientId` | The Keycloak client of the backend. Entry `ticket` needs it |
| `origins` | Needed. The web origins of the pages |
| `distances` | Needed. The four distances of `proximity-model` |
| `entry` | `ticket` by default, or `open` for everyone who signs in through the app |
| `nearest` | The most voices one person hears, 20 by default |
| `maxPeople`, `maxVoice` | Places per space, 100 and 50 by default |
| `messages` | `keep` 200, `hours` 24, `maxLength` 500, `perWindow` 10, `windowSeconds` 10 |

## Add an app to Keycloak

1. On the client of the pages, add an **Audience** mapper with the custom audience `proximity-chat`, for the access token only.
2. Create a confidential client for the backend. Turn on **Service accounts roles**, and turn off each other flow.
3. Add the same mapper to the backend client.
4. Add both client ids to the list of apps, and restart the service.
