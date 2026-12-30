---
title: "Run the proximity service on a shared server"
summary: "Adds proximity chat to a server that already runs another app's Caddy, Keycloak, and coturn, with checks and an undo."
---
# Run the proximity service on a shared server

These files add the proximity service and its audio server, LiveKit, to a server that already runs another app (ADR-0104). The service uses that app's Caddy, Keycloak, and coturn. [Event Storming](event-storming.md) is the worked example. [How it works](how-it-works.md) explains the parts, the sign-in, and which repository owns what.

CI rehearses these files against a stub of the other app, not against your server. Your server can differ, so do every check below.

Plan about one hour. The other app is down for a few minutes of it, in step 2.

| Public address | Use |
|---|---|
| `https://chat.example.com` | Positions, text, and voice states |
| `https://media.example.com` | Joining the audio, under `/rtc` only |
| Port 7881, TCP | Audio, when UDP doesn't get through |
| Port 7882, UDP | Audio |

Replace `example.com` and `203.0.113.10` in each command with your own values.

## What only you can do

No script and no test can do these for you:

- **DNS:** add the two host names.
- **Provider firewall:** open the two ports.
- **Subnet:** confirm that nothing else uses `172.30.90.0/24`.
- **Memory:** confirm that 1 GB is free.
- **Outage:** agree on a time with the people who use the other app.
- **Mobile test:** join from a phone on a mobile network.

## Before you start

Run the commands on the server, unless a step says otherwise.

1. Add two DNS records, `chat` and `media`, one level below the domain of the other app. Make each one a `CNAME` to that domain, so a new server address needs one change only. An `A` record with the address of the server also works.

   The domain is the value of `DOMAIN` in the other app's settings. If that is `app.example.com`, the names are `chat.app.example.com` and `media.app.example.com`. The domain must have no `AAAA` record, unless the server also answers on IPv6.

   Then check that both names print the address of the server.

   ```sh
   getent ahostsv4 chat.example.com media.example.com
   ```

2. Open 7881/TCP and 7882/UDP in the firewall of your provider, if it has one. Docker opens them past `ufw`.
3. Check Docker Compose. The version must be 2.24 or later.

   ```sh
   docker compose version
   ```

4. Check the memory. The `available` column must show 1 GB or more.

   ```sh
   free -h
   ```

5. Check that the subnet is free. The command must print the `default` line only.

   ```sh
   ip -4 route show match 172.30.90.250
   ```

   If it prints another line, choose another private `/24`. Use it in `event-storming.md` and in `LIVEKIT_PRIVATE_IP`.

6. Check that the ports are free. The command must print nothing.

   ```sh
   ss -Hlntu | grep -E ':788[12] '
   ```

7. Save a backup of the other app.

## Install

1. Clone this repository into its own folder, and open the folder. Every later command starts there.

   ```sh
   git clone <address of this repository> /srv/proximity
   cd /srv/proximity
   ```

2. Change the other app, as [the Event Storming guide](event-storming.md) shows. **This is the outage.** If the app's repository already holds those edits, deploy that version instead. Then check the subnet. The command must print `172.30.90.0/24`.

   ```sh
   docker network inspect -f '{{(index .IPAM.Config 0).Subnet}}' event-storming-server_default
   ```

3. Make the settings file. Only your user can read it.

   ```sh
   install -m 600 deploy/shared-server/.env.example deploy/shared-server/.env
   ```

4. Replace the empty secret of the audio server with a new one, at the end of the file.

   ```sh
   sed -i '/^LIVEKIT_API_SECRET=/d' deploy/shared-server/.env
   printf '\nLIVEKIT_API_SECRET=%s\n' "$(openssl rand -hex 32)" >> deploy/shared-server/.env
   ```

5. Fill in the other empty values. A comment explains each one.

   ```sh
   nano deploy/shared-server/.env
   ```

6. Make the list of apps.

   ```sh
   install -m 644 deploy/shared-server/apps.example.json deploy/shared-server/apps.json
   ```

7. Set `origins` to the address of the app's page, with no slash at the end.

   ```sh
   nano deploy/shared-server/apps.json
   ```

8. Check the settings. The command must print nothing. Otherwise it names the missing value.

   ```sh
   deploy/shared-server/compose.sh config -q
   ```

9. Add the app to Keycloak. If the app's repository has its own script for this, run that one and go to step 10. Otherwise use the script here. It changes the running realm, prints no secret, and is safe to repeat.

   ```sh
   deploy/shared-server/setup-keycloak.sh --realm eventstorming --page canvas-web --backend event-storming-backend --secret-file deploy/shared-server/event-storming.secret
   ```

10. Check Keycloak. The command must say `Nothing to change`.

    ```sh
    deploy/shared-server/setup-keycloak.sh --check --realm eventstorming --page canvas-web --backend event-storming-backend
    ```

11. Start the service. The first build takes a few minutes. The command must end with no error.

    ```sh
    deploy/shared-server/compose.sh up -d --build --wait
    ```

12. Copy `.env` and `apps.json` to your password manager, and `event-storming.secret` if step 9 made it. The app's backend needs that secret in its settings.

## Check the result

1. The service must be ready, with your app and `"voice":true`.

   ```sh
   deploy/shared-server/compose.sh logs proximity-server | grep 'service ready'
   ```

2. The service must reach the keys of Keycloak. The command must print `200`.

   ```sh
   deploy/shared-server/compose.sh exec proximity-server node -e 'fetch(process.env.OIDC_JWKS_URL).then((r) => console.log(r.status))'
   ```

3. From your own computer, check the public addresses.

   ```sh
   for url in chat.example.com/api/v1/me chat.example.com/healthz media.example.com/rtc/validate media.example.com/twirp/x; do curl -sS -o /dev/null -w "%{http_code} $url\n" "https://$url"; done
   ```

   The answers must be, in this order:

   | Answer | Meaning |
   |---|---|
   | 401 | The service answers, and wants a token |
   | 404 | The health check stays private |
   | 401 | LiveKit answers, and wants a token |
   | 404 | The admin API of LiveKit stays private |

4. From your own computer, check the TCP port. The command must report success.

   ```sh
   nc -vz 203.0.113.10 7881
   ```

5. Also from your own computer, check that nobody can reach the private ports. Both commands must fail.

   ```sh
   nc -vz -w 5 203.0.113.10 7880
   nc -vz -w 5 203.0.113.10 1300
   ```

6. On the server, get a token as the app's backend. If the app's own script made the secret, first save it in `deploy/shared-server/event-storming.secret` with mode 600. Delete that file after step 7.

   ```sh
   token=$(tr -d '\n' < deploy/shared-server/event-storming.secret | curl -sS -d grant_type=client_credentials -d client_id=event-storming-backend --data-urlencode client_secret@- https://auth.example.com/realms/eventstorming/protocol/openid-connect/token | sed -E 's/.*"access_token":"([^"]+)".*/\1/')
   ```

7. Show it to the service. The answer must hold `"role":"backend"`.

   ```sh
   printf 'Authorization: Bearer %s' "$token" | curl -sS -H @- https://chat.example.com/api/v1/me
   ```

8. Check that the other app still works.
9. When the app's page uses the service, let two people talk, one of them on a mobile network. Only this test proves UDP and the relay on your server.

## When something is wrong

| What you see | Look at |
|---|---|
| Compose names a missing value | That line in `.env` |
| `network ... not found` | `SHARED_NETWORK`. The other app must run first |
| `no configured subnet` or `invalid address` | The subnet edit in `event-storming.md`, or `LIVEKIT_PRIVATE_IP` |
| No certificate, or 502 | The logs of the other app's Caddy. A wrong DNS record is the usual cause |
| `invalid apps file` in the log | The field of `apps.json` that the message names |
| 401 for a person who signed in | Run the Keycloak check again. `OIDC_ISSUER` must equal the `iss` of the token |
| 403 `origin-not-allowed` | `origins` in `apps.json` |
| Text works, but the browser blocks the audio | The content policy of the app's page, in `event-storming.md` |
| Text works, but there is no sound | The provider firewall, and `PUBLIC_IP` |
| Sound works, but not on some networks | The relay rule in `event-storming.md`, `TURN_HOST`, and `TURN_SECRET` |

`deploy/shared-server/compose.sh logs --tail 100` shows the last lines of both programs.

## Update

An update closes every open socket for a moment. It also drops the messages, because the service keeps them in memory only.

1. Write down the running version.

   ```sh
   git rev-parse --short HEAD
   ```

2. Get the new files.

   ```sh
   git pull
   ```

3. Read what changed in the settings, and add any new value to `.env`.

   ```sh
   git diff <the version from step 1> -- deploy/shared-server
   ```

4. Start the new version, then repeat "Check the result".

   ```sh
   deploy/shared-server/compose.sh up -d --build --wait
   ```

**Undo an update:** go back to the version from step 1, and start it.

```sh
git checkout <the version from step 1>
deploy/shared-server/compose.sh up -d --build --wait
```

Before the next update, run `git switch main`.

## Daily use

- **Changed `apps.json`:** run `deploy/shared-server/compose.sh restart proximity-server`.
- **Changed `.env`, or the relay secret of the other app:** run `deploy/shared-server/compose.sh up -d --wait`.
- **New audio secret:** repeat steps 4, 8, and 11 of "Install".
- **After a restart of the server:** both projects start on their own.
- **Before a `down` of the other app:** run `deploy/shared-server/compose.sh down` first. Its network can't go while this project uses it. Start the other app first afterwards.
- **Monitoring:** the monitor of the other app doesn't watch this service. Watch `https://chat.example.com/api/v1/me`, and expect 401.

## Remove the service

This leaves the other app running. The service keeps no data.

1. Stop the service.

   ```sh
   deploy/shared-server/compose.sh down
   ```

2. Undo the changes to the other app, as `event-storming.md` shows. You can do this later, because they do no harm.
3. Close the two ports in the provider firewall, and remove the two DNS records.
4. Remove the folder `/srv/proximity`. It holds your settings and secrets.

## Add another app

All apps share one realm, because the service trusts one `OIDC_ISSUER`.

1. Add a second entry to `apps.json`. No two apps may share a client id.
2. Add the audience and the backend's client to the realm, from that app's repository if it can (see [How it works](how-it-works.md)). Otherwise run `setup-keycloak.sh` with its clients and a new secret file.
3. Restart `proximity-server`.
4. Allow both public addresses in the content policy of that app's page.

## Use another server

The other stack needs these parts:

- a Caddyfile that takes the blocks and the global log filter of `Caddyfile.snippet`, and `DOMAIN` in the environment of Caddy
- a Docker network with a configured subnet, and a free fixed address in it
- a Keycloak that this network reaches
- a coturn with `use-auth-secret`, on port 3478 for UDP and port 5349 for TLS
- the two relay options of `event-storming.md`, if its coturn refuses private addresses

Set `SHARED_NETWORK`, `LIVEKIT_PRIVATE_IP`, and `SHARED_ENV_FILE` to match. Use a server where no other container on that network has the name `livekit` or `proximity-server`.

## Limits that you accept

- **Containers on the shared network:** they reach ports 1300 and 7880 without Caddy. Both still want a signed token.
- **A forged client address:** Caddy replaces `X-Forwarded-For`, so nobody outside can forge it. A container on the network, or a program on the server, can. It could then pass the cap of 50 silent sockets per client, or use up the cap of another person. It gets no access that way.
- **The other direction:** these two containers can reach the other app's database port. Its password still protects it.
- **Secrets:** anyone who may run Docker on this server can read them with `docker inspect`.
- **Browsers see one private address:** LiveKit offers `172.30.90.250` beside the public address, because the relay needs it.
- **Relay places:** Event Storming's coturn gives out 40 relays at once. A person who needs the relay takes about two, one for each relay address. That leaves room for about 20 such people. Until Event Storming moves its voice to this service, its own voice shares the 40.
- **One person can take every relay:** see the next section.
- **Processor and memory:** the limits in `compose.yml` are estimates. Watch them with `docker stats` during the first busy meeting.

### One person can take every relay

- **Who:** a person who signed in and may enter a space. coturn allows 12 relays per user name, but LiveKit makes a new name at each join. Each name works for an hour, so four joins are enough.
- **What breaks:** new people who need the relay get no sound. Everyone who reaches ports 7881 or 7882 directly still talks, and text still works.
- **How to see it:** coturn answers `error 486: Allocation Quota Reached`. Its log shows that only with the option `--verbose`, which Event Storming leaves out. Add the option to its coturn `command` while you look, and take it out afterwards.
- **How to end it:** remove the person from the app. Then replace coturn, which ends every relay:

  ```sh
  /srv/event-storming/deploy/server/compose.sh up -d --wait --force-recreate coturn coturn-cert-reload
  ```

  The names that the person already has work until their hour ends. To stop those at once, change `TURN_SECRET` in the settings of Event Storming. Then run `up -d --wait` in both projects.
- **The way out:** give this service a coturn of its own, with its own ports and quota. This guide doesn't cover it. The present setup shares one relay to keep the server small.
