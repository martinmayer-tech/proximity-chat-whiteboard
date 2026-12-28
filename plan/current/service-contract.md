---
title: "Contract of the proximity service"
summary: "The settings, routes, socket messages, and module boundaries that every part of row 84 builds against."
---
# Contract of the proximity service

The parts of row 84 build against this file. `docs/openapi.yaml` and `docs/live-protocol.md` in `src/proximity-server/` hold the shipped form.

## Settings

| Variable | Meaning |
|---|---|
| `PORT`, `HOST` | Default 1300 and `127.0.0.1` |
| `OIDC_ISSUER` | Needed. The service has no mode without sign-in |
| `OIDC_AUDIENCE` | Default `proximity-chat` |
| `OIDC_JWKS_URL` | Default from the issuer |
| `APPS_FILE` | Needed. Path of the JSON list of apps |
| `LIVEKIT_API_URL`, `LIVEKIT_PUBLIC_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | All four or none. With none, the service has text and positions but no voice |

## List of apps

The key is the app id, `^[a-z0-9][a-z0-9-]{0,62}$`. An unknown field, or a client id that two entries share, stops startup.

```json
{
  "apps": {
    "whiteboard": {
      "clientId": "canvas-web",
      "backendClientId": "whiteboard-backend",
      "origins": ["http://localhost:5173"],
      "entry": "ticket",
      "distances": { "reference": 300, "fadeStart": 1500, "silence": 2000, "close": 2400 },
      "nearest": 20,
      "maxPeople": 100,
      "maxVoice": 50,
      "messages": { "keep": 200, "hours": 24, "maxLength": 500, "perWindow": 10, "windowSeconds": 10 }
    }
  }
}
```

Each app needs `clientId`, `origins`, and `distances`. `entry` is `ticket` or `open`. The other values above are the defaults. Entry `ticket` needs `backendClientId`.

## Names

- Space: `^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$`. It belongs to the app of the token.
- User id: 1 to 128 printable ASCII characters, percent-encoded in a path. It is the token's `sub`.
- Peer id: a random id per connection. It is also the identity in LiveKit. One person with two tabs has two peers.
- Room in LiveKit: `{app}/{space}`.

## HTTP routes

A reply for an error is `{"error": "code"}`. A backend route takes a token whose `azp` is the app's `backendClientId`, else 403 `backend-only`.

| Route | Who | Reply |
|---|---|---|
| `GET /healthz` | anyone | `ok` |
| `GET /api/v1/me` | person or backend | 200 `{userId, name, app, role}` with role `person` or `backend` |
| `POST /api/v1/spaces/{space}/tickets` `{userId}` | backend | 201 `{ticket, expiresAt}`. One use, 60 seconds |
| `DELETE /api/v1/spaces/{space}/people/{userId}` | backend | 204, also for a person who isn't there |
| `GET /api/v1/spaces/{space}/people` | backend | 200 `{people: Person[]}` |
| `GET /api/v1/spaces/{space}/messages?after={id}&limit={1..200}` | backend | 200 `{messages: SpaceMessage[]}`, oldest first |
| `POST /api/v1/spaces/{space}/messages` `{agent: {id, name}, text, position}` | backend | 201 `SpaceMessage` |
| `POST /api/v1/livekit/webhook` | LiveKit | 200, or 401 for a bad signature |

Shared refusals: 400 `invalid-request`, 401 `unauthorised`, 403 `unknown-app`, 403 `origin-not-allowed`, 404 `not-found`, 405 `method-not-allowed`, 413 `body-too-large`, 415 `unsupported-media-type`, 429 `rate-limited`, 500 `internal-error`, 503 `auth-unavailable`.

## Socket `/api/v1/spaces/{space}/live`

Text frames of JSON, at most 16 KiB. The token goes in the first frame and never in the address. The upgrade needs an `Origin` that some app lists. The join needs one that the token's own app lists. A client with no `Origin` header passes, because its token still counts.

From the page:

| Frame | Meaning |
|---|---|
| `{type: "join", accessToken, ticket?, position?}` | First frame, within 10 seconds |
| `{type: "token", accessToken}` | Renews the token, for the same person and app |
| `{type: "move", position}` | Each batch carries the newest only. All frames together may reach 60 a second, with bursts of 240 |
| `{type: "voice", state}` | `off`, `muted`, or `live`. Leaving `off` takes a voice place and gets an `audio` frame |
| `{type: "audio"}` | Asks for a new audio token, while voice is not `off` |
| `{type: "ping"}` | Asks for a `pong`, so a page notices a dead path |
| `{type: "say", text, ref, position?}` | Sends a message from the point, or from the person's own position |

From the service:

| Frame | Meaning |
|---|---|
| `{type: "welcome", peerId, userId, name, app, space, distances, nearest, maxLength, voice, people, messages}` | `voice` tells whether the service has audio. `people` includes the person |
| `{type: "joined", person}`, `{type: "changed", person}`, `{type: "left", peerId}` | Presence |
| `{type: "moved", moves: [{peerId, position}]}` | One batch every 50 ms at most |
| `{type: "message", message, ref?}` | `ref` goes only to the sender |
| `{type: "pong"}` | Answers a `ping` |
| `{type: "audio", url, token}` | Where and how to join the audio |
| `{type: "refused", code, ref?}` | One frame failed. The socket stays open. Codes: `rate-limited`, `invalid-text`, `no-position`, `voice-full`, `no-voice`, `audio-unavailable` |

Close codes:

| Code | Meaning | The SDK |
|---|---|---|
| 1009 | A frame over 16 KiB | stops |
| 4400 | Bad frame, or too many frames | stops |
| 4401 | Bad or expired token | gets a new token and joins once more |
| 4403 | No valid ticket, wrong origin, unknown app, or removed. The reason text holds `ticket`, `origin`, `app`, or `removed` | stops on all but `ticket`, which it tries once more |
| 4408 | No join within 10 seconds | joins again |
| 4409 | The space is full | stops |
| 4429 | Too many connections for one person | stops |
| 1013 | The service can't check tokens now, or the reader is too slow | waits and joins again |
| 1012 | The service restarts | waits and joins again |

## Keycloak

- Each client gets its own audience mapper for `proximity-chat`. A client scope in the realm file would remove the built-in scopes.
- A backend is a confidential client with a service account and no other flow. Its token carries the same audience.
- `aud` is a string or a list.

## Shared types, in `proximity-model`

```ts
export type VoiceState = "off" | "muted" | "live";
export interface Person { peerId: string; userId: string; name: string; position: Point | null; voice: VoiceState }
export interface Author { kind: "person" | "agent"; id: string; name: string }
export interface SpaceMessage { id: string; at: string; from: Author; text: string; position: Point }
```

`nearestInRange(self, others, open, distances, limit)` returns the ids of the nearest peers in range.

## Rules

- A person's name comes from the token: `name`, then `preferred_username`, then the id. The service removes control and bidirectional characters, and cuts it to 100 characters.
- A new ticket for a removed person lets them in again. A removal voids open tickets, closes the sockets with 4403, and removes their peers from LiveKit.
- In a space with entry `open`, a removed person can come back.
- When a socket ends or its voice goes `off`, the service removes its peer from LiveKit. The same call revokes the peer's audio tokens (`revokeTokenTs`).
- LiveKit runs with `token_revocation` on and `room.auto_create` off, so the service creates the room before each audio token.
- When LiveKit reports a participant who is not a live peer with voice on, the service removes them. Every 15 seconds and at startup, it also removes anyone else in the rooms who has no voice place.
- An audio token lasts 30 seconds, for one room and one peer, with microphone and listening rights only.
- The logs hold ids and codes, never text, positions, names, or tokens.
- The service holds at most 1,000 spaces per app, 10 connections per person, and 5 open tickets per person and space.
- A space with no peers keeps its messages until they expire.
