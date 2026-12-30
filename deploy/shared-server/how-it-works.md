---
title: "How the proximity service joins your app"
summary: "What is public, how a person gets in, who decides what, and which repository owns each part of the setup."
---
# How the proximity service joins your app

This page explains the parts and the sign-in. The [install guide](README.md) holds the commands. The examples use Event Storming.

## The parts

The app needs two new programs: `proximity-server` and LiveKit. Its server already runs the rest.

| Part | Runs where | Its job here |
|---|---|---|
| `proximity-server` | New, in the project `proximity` | Positions, text, and permission for the audio |
| LiveKit | New, in the project `proximity` | Carries the audio |
| Keycloak (`identity`) | The app's stack | Proves who a person is |
| The app's backend (`sync-server`) | The app's stack | Decides who may enter each space |
| Caddy | The app's stack | HTTPS, and which paths are public |
| coturn | The app's stack | Relays audio on strict networks |

The service stores nothing on disk. It keeps messages in memory for up to 24 hours, and a restart drops them.

## What is public

The browser of each person connects to both programs directly, so both need a DNS name.

| Address | Who connects | Public |
|---|---|---|
| `chat.example.com`, port 443 | Browsers, for positions, text, and voice states | Yes, through Caddy |
| `media.example.com`, port 443 | Browsers, to join the audio | Yes, through Caddy, and `/rtc` only |
| 7881/TCP and 7882/UDP | Browsers, for the audio | Yes, straight to LiveKit |
| Ports 1300 and 7880 | Caddy and the app's backend, inside Docker | No. Never open them |

- Add a `CNAME` for `chat` and for `media` that points at the app's domain. An `A` record with the address of the server also works, and a wildcard record that already points there covers both.
- Both names sit one level below the app's domain. For an app at `app.example.com`, they are `chat.app.example.com` and `media.app.example.com`.
- The audio itself doesn't use DNS. LiveKit gives browsers the address in `PUBLIC_IP`, so change that setting if the server moves.
- Caddy gets both certificates on its own.

## How a person gets in

People use the account that they already have.

```mermaid
sequenceDiagram
    participant P as Browser
    participant K as Keycloak
    participant E as App backend
    participant S as proximity-server
    participant L as LiveKit
    P->>K: Sign in to the app
    K-->>P: Access token
    P->>E: Ask to enter a space
    E->>E: Check the person's right to it
    E->>S: Ask for a ticket, with the backend's own token
    S-->>E: Ticket
    E-->>P: Ticket
    P->>S: Join with the access token and the ticket
    S-->>P: Audio token, when the person joins voice
    P->>L: Join the audio with that token
```

## What protects the public addresses

- **Two proofs.** A person needs a valid access token and a ticket for that space. A ticket works once, for one person, within 60 seconds.
- **The right audience.** A token must hold the audience `proximity-chat`, and come from a client in `apps.json`. The service checks its signature with Keycloak's public keys.
- **The right page.** The service refuses a browser whose page isn't in `origins`.
- **The audio.** LiveKit accepts only tokens signed with a secret that it shares with `proximity-server`. A person has 30 seconds to use one.
- **Removal.** When a person loses access, the backend tells the service. Text and voice then end at once.
- **Private paths.** Caddy answers 404 for the admin API of LiveKit, the webhook, and the health check.
- **Encryption.** HTTPS covers the messages, and WebRTC encrypts the audio. LiveKit decrypts the audio to pass it on, so whoever runs the server could listen.
- **Names.** The service never shows a person's name if it holds an `@`, so an email address stays private.

"Limits that you accept" in the install guide lists what this doesn't cover.

## What links the app to Keycloak

Two changes to the app's realm make the link:

1. The page's client, `canvas-web`, gets a mapper that adds the audience `proximity-chat` to its access tokens.
2. A confidential client, `event-storming-backend`, lets the backend ask for tickets. It has the same mapper and no other rights.

Don't reuse a client that can manage accounts, such as `sync-server-team`. The backend hands its token to another program on each call.

## Which repository owns what

The app's repository owns every change to the app's own stack, so a rebuild of that stack brings them back (ADR-0107).

| Part | Owner |
|---|---|
| Both changes to the realm, and the backend's secret | The app |
| The Caddy hosts, the fixed subnet, and the relay rule | The app |
| The addresses in the content policy of the page | The app |
| `proximity-server`, LiveKit, and their Compose files | This repository |
| `.env` and `apps.json` of the service | The server, with a copy in a password manager |

**The realm needs both a file and a script.** Keycloak reads a realm file only when the realm doesn't exist yet.

- **The realm file** covers a new server. It names the secret as a variable, such as `${PROXIMITY_CLIENT_SECRET}`, and Keycloak takes the value from its environment. The file itself holds no secret.
- **A script** covers a running server. It adds the same two parts to the live realm, and is safe to repeat.
- **A backup** of Keycloak's database holds both parts already.

If an app has no realm file or script of its own, use `setup-keycloak.sh` from this folder. After a rebuild from nothing, run it again.

## The order on an existing server

1. Add the DNS records, open the two ports at the provider, and check that 1 GB of memory is free. The running app doesn't notice.
2. Deploy the app's version that holds its server edits. This is a short outage, because the Docker subnet changes.
3. Add both parts to the running realm.
4. Install the two programs.
5. Give the backend its secret and the addresses of the service, and start it again.
6. Test with two people, one of them on a mobile network.
