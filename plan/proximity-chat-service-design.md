---
title: "Proximity chat as a service"
summary: "The approved design of the proximity chat service, with the results of the LiveKit trial."
---
# Proximity chat as a service: design proposal

**Date:** 2026-12-28
**Status:** approved by the human on 2026-12-28. ADR-0100 records the decision.
**Host:** the Contabo server that runs the Event Storming app, for a very small number of users. A company with about 20 users may come next.
**Scope:** positional voice and positional text messages. Event Storming removes its own voice and chat, and uses this service. Video is out of scope.

## Summary

Proximity chat becomes its own small service. Any app sends positions, and gets voice and text from the people nearby.

- **`proximity-server`** checks who may join, holds positions and recent messages, and issues the tokens for audio.
- **LiveKit**, a self-hosted open-source media server, carries the audio. The human chose it on 2026-12-28.
- **`proximity-client`** is a browser SDK with no framework. An app needs no WebRTC code.
- **Keycloak** signs people in through the realm that Event Storming already uses.
- **The whiteboard** uses the service first. Event Storming follows, then removes its own voice and chat.

## Why LiveKit

With direct links, each person hears at most 8 others. If 20 colleagues gather in one place, some can't hear each other. LiveKit removes that limit, and each browser uploads its voice once instead of up to 8 times.

| Gain | Cost |
|---|---|
| 20 people can all hear each other | One more container to run and update |
| Less upload and less work per browser | Two more public ports |
| People don't see each other's network addresses | Audio is no longer encrypted from browser to browser, so whoever runs the server could listen |

## What the trial showed

The agent ran LiveKit 1.14.1 with `livekit-client` 2.26.3 in Chromium on 2026-12-28. The server and all 20 people ran on one 4-core machine.

| Test | Result |
|---|---|
| 20 people, each hearing the 19 others | All 380 voice streams played |
| Server load in that test | 0.15 of one core, about 120 MB more memory, and 8.9 Mbit/s outbound |
| A speaker allows only named listeners, and another browser asks anyway | It gets no audio |
| A speaker allows a new listener | Audio arrives in 0.1 s |
| Someone with no permission to listen asks for a voice | No audio |
| The server subscribes that same person | LiveKit accepts the call and sends no audio |
| A removed person comes back with the same token | Allowed until the token expires |
| The same, with a 5-second token | Refused when tried 71 s later |

- **The fifth and sixth rows overturn the first design.** It relied on LiveKit's documentation, which says that the server can subscribe a person who lacks the permission. In this version, no audio came. The speaker's list replaces that idea.
- **Expiry has some grace.** LiveKit accepted the 5-second token for longer than 5 seconds, so a removal needs more than a short token.

## What the Event Storming server already has

This comes from the deployment files in the `event-storming` repository. The agent has not seen the server itself.

| Part | Reuse |
|---|---|
| Caddy, with automatic certificates | Add two hostnames, `chat` and `media`, and a DNS record for each |
| Keycloak 26.4, realm `eventstorming` | Add one client scope and one client per app |
| coturn on 3478, 5349, and 49160 to 49200 | Share it as the fallback for networks that block LiveKit's ports |

Two containers are new: `proximity-server` and LiveKit. LiveKit needs two more open ports, 7881 on TCP and 7882 on UDP. One LiveKit server needs no Redis. The service needs no database: the list of apps is a settings file, and everything else is live data.

## What Event Storming needs from the service

The service must cover these before Event Storming removes its own code:

| Today in Event Storming | In the service |
|---|---|
| Voice links within 1,000 units, dropped past 1,200 | The app sets its own distances |
| At most 6 links per person | The nearest 20 voices by default, set by the app |
| At most 50 people in voice per canvas | A limit per space, set by the app |
| Viewers may use voice and chat | The ticket decides, and Event Storming issues one to viewers |
| Text messages of 1 to 500 characters, from a point on the canvas | The same |
| 200 messages per canvas, for up to 24 hours, cleared by a restart | The same by default |
| 10 messages per 10 seconds per person | The same by default |
| Agents read and send messages through MCP tools, but never join voice | The same tools, which call the service through Event Storming's backend |
| Position comes from the centre of the view | The app sends any point, so this can stay |

The tutorial has steps for chat and voice, and they need the new events from the SDK.

## Architecture

```mermaid
flowchart LR
    subgraph App["Any app"]
        UI[App page] --> SDK[proximity-client]
        BE[App backend]
    end
    subgraph Host["Contabo server"]
        CA[Caddy]
        KC[Keycloak]
        PS[proximity-server]
        LK[LiveKit]
        TU[coturn]
    end
    UI -->|sign in| CA
    CA --> KC
    CA --> PS
    BE -->|ticket for one person| CA
    SDK -->|"token, ticket, positions, text"| CA
    CA --> LK
    SDK <-->|audio| LK
    SDK <-->|audio, as a fallback| TU
    TU <--> LK
    PS -->|remove a person| LK
```

| Component | Owns |
|---|---|
| `proximity-model` (new) | Distance rules, position checks, message format |
| `proximity-server` (new) | Spaces, tickets, live positions, recent messages, audio tokens |
| LiveKit (new, third party) | Audio transport |
| `proximity-client` (new) | Microphone, speaker allowlists, audio placement, messages, reconnects |
| `canvas-web`, `sync-server` | The whiteboard only. Their voice code goes. |

A **space** is one shared area, such as a board, a game map, or an office floor. Its name belongs to one app, so two apps can't meet by accident.

## Sign-in and access

All apps share one Keycloak realm. Each app keeps its own Keycloak client.

1. A new client scope, `proximity-chat`, adds the audience `proximity-chat` to the access token. Only apps with this scope can use the service.
2. The service checks signature, issuer, audience, and expiry, as `sync-server` does now.
3. The `azp` claim names the app. The service looks it up in its list of registered apps.

A valid sign-in proves who a person is. It doesn't prove that they may enter a given space, because only the app knows that. The app picks one rule for its spaces:

| Rule | How it works | Suits |
|---|---|---|
| **Ticket** (default) | The app's backend checks its own rules, then gets a one-time ticket for one person and one space | Boards, private rooms |
| **Open to the app** | Anyone signed in through that app can join | Public lobbies, apps with no backend |

```mermaid
sequenceDiagram
    participant P as App page
    participant B as App backend
    participant S as proximity-server
    participant L as LiveKit
    P->>B: open space
    B->>B: check own access rules
    B->>S: request ticket (service account)
    S-->>P: ticket, through the backend
    P->>S: connect with user token and ticket
    S->>S: same person in both?
    S-->>P: people, positions, audio token
    P->>L: own voice, and who may hear it
    L->>P: voices in range
    P->>S: positions and text
```

- **Removal:** the backend ends a person's access with one call. The service closes the connection and removes the person from LiveKit. It issues audio tokens that last seconds, and removes the person again if they return before the token stops working.
- **Expiry:** the SDK renews the Keycloak token on the open connection. With no renewal, access ends when the token does.
- **Accounts:** the `eventstorming` realm allows no self-registration, so an Owner adds each person. The whiteboard has its own realm today. Any whiteboard accounts that matter need adding again.

## Distance rules

- Each app sets its own distances: full volume, silence, and the gap that stops flapping.
- Each speaker's browser tells LiveKit who may hear it, from the positions of the others. LiveKit enforces that list.
- Each listener's browser asks only for the nearest voices, up to the app's limit.
- The page shows text messages sent from nearby. Everyone in the space may read every message, as in Event Storming today. Distance filters the view and protects nothing.
- Position is a claim that the browser makes. A changed browser can claim a false one, but others then see it there. An app that needs private voice or text uses separate spaces, because the server enforces those.

## Interfaces

HTTP, for app backends:

| Call | Purpose |
|---|---|
| `POST /api/v1/spaces/{space}/tickets` | Issue a one-time ticket for one person |
| `DELETE /api/v1/spaces/{space}/people/{userId}` | End a person's access |
| `GET /api/v1/spaces/{space}/people` | List who is present |
| `GET /api/v1/spaces/{space}/messages` | Read messages, for agents |
| `POST /api/v1/spaces/{space}/messages` | Send a message for a named agent |

SDK, for app pages:

```ts
const chat = await joinSpace({
  url: "https://chat.example.com",
  space: "floor-2",
  accessToken: () => auth.getToken(),
  ticket: () => fetchTicket("floor-2"),
});

chat.move({ x: 120, y: 480 });
await chat.unmute();
chat.on("people", (people) => render(people));
chat.on("message", (message) => show(message));
await chat.send("Look at this one");
await chat.leave();
```

## Security

- One app can't read, name, or join another app's spaces.
- Limits apply per person, per space, and per app, so one busy app can't slow the others.
- The name that others see comes from the Keycloak token, never from the page.
- An app backend names its agents, and other people see them marked as agents.
- The service records no audio, and logs no message text.
- The LiveKit and relay secrets stay on the server. Browsers get credentials that expire.
- Each app registers its allowed web origins.

## Delivery plan

The whiteboard keeps working throughout. Rows 84 to 89 ship together as row 84, because the human asked for speed (ADR-0102). The other rows ship alone.

| Row | Feature | Done when |
|---|---|---|
| 83 | `proximity-model` | The whiteboard uses it with no change in behaviour |
| 84 | `proximity-server` and Keycloak scope | It refuses a token made for another audience |
| 85 | Apps, spaces, and tickets | Two apps with the same space name stay apart |
| 86 | Live positions and presence | They reach only people in the same space |
| 87 | LiveKit audio | The trial's checks run in CI, and a removed person stays out |
| 88 | Text messages, with agent access | Every text row of the Event Storming table passes a test |
| 89 | `proximity-client` | A sample page on another origin talks and types in Chromium, Firefox, and WebKit |
| 90 | Whiteboard moves to the service | All current voice tests pass, and `sync-server` holds no voice code |
| 91 | Deployment on a shared server | A rehearsal runs the service beside Event Storming's Caddy, Keycloak, and coturn |
| 92 | Load and security check | 20 people in one space, with measured limits in the docs |

## Order of the switch in Event Storming

These are rows for the `event-storming` roadmap, not this one. The old code goes last, so people always have voice and chat.

1. Add the `chat` and `media` hostnames to Caddy, and the scope and clients to the realm.
2. Move the page and the agent tools to the service, and check them on the live server.
3. Remove the old voice and chat code. Keep coturn, because the service uses it.

## Risks

| Risk | Response |
|---|---|
| The apps share 41 relay ports and one limit of 40 relays | Only people behind strict networks use the relay. Row 92 measures it, and both numbers are settings. |
| A company network allows only port 443 | Neither LiveKit's ports nor the relay's would pass. Test from the company's network before go-live. A relay on port 443 needs a second IP address or a proxy change. |
| One server runs everything, so a restart stops all apps | Accept it at this size |
| A service update could disturb Event Storming | The service runs as its own Compose project, with memory and CPU limits |
| A LiveKit update changes a rule that the design needs | Row 87 keeps the trial's checks in CI |

## A deployment for a company

- Give the company its own deployment, with its own Keycloak. Its people and conversations then stay apart from Event Storming's other users.
- Keycloak can sign people in through the company's own identity provider. Neither the service nor the apps would change.
- The settings file holds every address and distance, so one version of the code serves both.

## Not verified

- LiveKit over the real internet, through coturn, and in Firefox and WebKit. The trial ran on one machine, in Chromium only.

- The size of the Contabo server, its free memory, and what runs on it now. Event Storming's guide asks for 2 CPUs and at least 4 GB.
- Whether the server runs the current version of the deployment files.

## Sources

- The trial of LiveKit 1.14.1 on 2026-12-28
- [LiveKit room service API](https://docs.livekit.io/reference/other/roomservice-api/), the page that the trial contradicts, read as a search extract
- `event-storming` repository: `deploy/server/README.md`, `deploy/server/Caddyfile`, `deploy/server/compose.server.yml`, `deploy/coturn/compose.production.yml`, the realm file, ADR-0035, and ADR-0036, read on 2026-12-28
- This repository: ADR-0009, ADR-0011, ADR-0015, ADR-0067, and ADR-0089
