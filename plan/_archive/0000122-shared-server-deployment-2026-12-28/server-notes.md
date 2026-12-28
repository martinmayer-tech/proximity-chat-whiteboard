---
title: "Notes on the shared server"
summary: "What the Event Storming server runs, and what a relayed call through its coturn needs, from files and local tests."
---
# Row 91: proximity service beside Event Storming

`ES:` = `/home/user/martinmayer-tech/event-storming` at 4281d4d. CO = `ES:deploy/coturn/compose.production.yml`, CS = `ES:deploy/server/compose.server.yml`. **Tested** = run here with the LiveKit 1.14.1 binary, coturn 4.6.1 (production is 4.19.2) and Chromium, no Docker. **Inferred** = read from files or known tool behaviour.

## 0. Main finding: relay
With LiveKit advertising only the public IP, relayed voice fails. coturn rewrites its own `--external-ip` to `--relay-ip` before the peer check (CO:63-66). Packets for `PUBLIC:7882` then go to coturn's own container.

| Tested, relay-only browser | Result |
|---|---|
| A. `node_ip` public only | fails |
| B. plus `advertise_internal_ip: true` | fails, coturn logs "peer IP denied" |
| **C. B plus `--allowed-peer-ip={LiveKit container IP}`** | **connects, 150 audio packets received** |
| D. A plus the allow rule | fails |
| E. LiveKit shares coturn's IP | connects, no new rule |

Choose C. E ties LiveKit to coturn's container.

## 1. Network and Caddy
- Neither compose file declares a network. The project is `event-storming-server` (`ES:deploy/server/compose.sh:12`), so the network is `event-storming-server_default`, a plain bridge. Another project joins with `external: true` and that `name`.
- Caddy finds upstreams by service name, such as `sync-server:1234` (`ES:deploy/server/Caddyfile:14,23,31`).
- C needs a fixed LiveKit IP, and Docker gives one only on a network with a configured subnet. Add to CS:

```yaml
networks:
  default:
    ipam:
      config: [{subnet: 172.30.90.0/24, ip_range: 172.30.90.0/25}]
```
- LiveKit gets `ipv4_address: 172.30.90.250`, outside the dynamic range. This recreates the network once: a short outage.
- Do not attach coturn to a second network. `hostname -i` (CO:65-66) would return two addresses and break its options.
- Keep LiveKit on this one network, because it advertises every interface address.
- Joining `default` also lets our containers reach their Postgres.

Append to the Caddyfile:
```
chat.{$DOMAIN} {
	import common
	@internal path /api/v1/livekit/* /healthz
	respond @internal 404
	reverse_proxy proximity-server:1300
}
media.{$DOMAIN} {
	import common
	@rtc path /rtc /rtc/*
	handle @rtc {
		reverse_proxy livekit:7880
	}
	handle {
		respond 404
	}
}
```
- Caddy passes WebSockets with no extra setting. Restart `proxy` afterwards, because the single-file mount (CS:44) can keep the old file. That drops open sockets.
- **CSP:** the page sends `default-src 'none'` and a `connect-src` list built into the image (`ES:src/canvas-web/securityHeaders.ts:40-50`). Set in ES `.env`, then rebuild `canvas-web`: `VITE_CONNECT_ORIGINS=https://chat.D,wss://chat.D,https://media.D,wss://media.D`. Already wired (CO:23-24).
- No `Permissions-Policy` blocks the microphone. `apps.json` `origins` must hold `https://D`.

## 2. Keycloak
- `OIDC_ISSUER=https://auth.D/realms/eventstorming` (`ES:deploy/server/setup.sh:39`)
- `OIDC_JWKS_URL=http://identity:8080/realms/eventstorming/protocol/openid-connect/certs` (same as CS:12)
- `KC_HOSTNAME` fixes the issuer (CS:80), so backend tokens fetched at `http://identity:8080` should carry the same `iss` (inferred).
- The realm file loads only into a new realm. Change both `ES:deploy/server/realm/eventstorming-realm.json` and the live realm.

Follow `ES:deploy/server/team-setup.sh:42-67`, then:
```sh
page=$(kcadm get clients -r eventstorming -q clientId=canvas-web --fields id --format csv --noquotes)
back=$(kcadm create clients -r eventstorming -i -s clientId=event-storming-backend -s publicClient=false \
  -s standardFlowEnabled=false -s implicitFlowEnabled=false -s directAccessGrantsEnabled=false -s serviceAccountsEnabled=true)
printf '{"secret":"%s"}' "$secret" | kcadm update "clients/$back" -r eventstorming -f -
for id in "$page" "$back". Do kcadm create "clients/$id/protocol-mappers/models" -r eventstorming -f - <<'J'
{"name":"proximity-chat-audience","protocol":"openid-connect","protocolMapper":"oidc-audience-mapper","config":{"included.custom.audience":"proximity-chat","access.token.claim":"true","id.token.claim":"false","introspection.token.claim":"true"}}
J
done
```
Not run here. Skip what exists on a second run.

**`sync-server-team`:** it would work with the mapper, but do not use it. Its service account holds `manage-users` (team-setup.sh:66-67), so every call would hand proximity-server a token that can manage accounts.

## 3. coturn
- 4.19.2 on the default bridge, `use-auth-secret`, realm `turn.D`, 3478 udp/tcp, TLS 5349, relay 49160-49200/udp (CO:48-61, 99-103). Quotas: 12 per user, 40 in total (CO:68-69).
- It denies all private ranges (CO:72-95) and allows only itself (CO:66). An allow beats a deny.
- **Exact rule**, after CO:66: `- --allowed-peer-ip=172.30.90.250`. Add `--no-tcp-relay` too, so no TURN user can open TCP to LiveKit's 7880.
- LiveKit: `node_ip: {public IP}`, `use_external_ip: false`, `advertise_internal_ip: true`, and `turn_servers` for `turn.D` 3478 `udp` and 5349 `tls`.
- **Secret:** `TURN_SECRET` is in ES `deploy/server/.env`, which git ignores (`ES:.gitignore:29`). Our `compose.sh` passes two files: `--env-file /srv/event-storming/deploy/server/.env --env-file {ours}`. Compose fills `${TURN_SECRET:?}` into the YAML in `LIVEKIT_CONFIG`. No file holds a copy, and git tracks none. `docker inspect` still shows it, as with coturn today. ES `.env` also supplies `DOMAIN`, `TURN_EXTERNAL_IP`, `TURN_REALM`, `OIDC_ISSUER`.
- **Capacity:** one relay-only connection took one relay port per TURN URL (tested with one URL), so two here. About 20 people would fill the pool that Event Storming voice also uses. Consider a wider range and quota.

## 4. Operations
| Item | Finding |
|---|---|
| Files | Write a standalone compose file, project `proximity` |
| Build | ES builds on the server: `git pull`, `compose.sh up -d --build --wait` (`ES:deploy/server/README.md:197-202`). No registry. Do the same; LiveKit is pulled by digest |
| Host ports | Only 7881/tcp and 7882/udp. Keep 7880 and 1300 internal. |
| Firewall | Docker ports bypass `ufw` (`ES:deploy/server/prepare.sh:36`). Open both ports in the provider firewall, if there is one |
| Limits | ES production sets none. Start with LiveKit 512m and 1 CPU, proximity 256m and 0.5 CPU. Estimates |
| Health | Reuse root `docker-compose.yml:145-149` and `175-179`. The ES monitor checks three fixed URLs (CS:155) and will not notice us |
| Logs | ES sets no rotation. Set `json-file`, `max-size: 10m`, `max-file: 3` on ours |
| Backup | No data: messages live in memory. Keep our `.env` in the password manager. |
| Start order | `depends_on` cannot cross projects. ES must be up first. ES `down` cannot remove the network while we are attached |

## 5. CI rehearsal without the ES repository
A stub project named `event-storming-server` with the subnet above:
- `proxy`: caddy 2.11.9, `local_certs`, port 8543, our site blocks plus `auth`
- `identity`: Keycloak 26.4, a small `eventstorming` realm without our mapper or backend client
- `coturn`: 4.19.2 with the CO options copied, plus our rule, and a TLS certificate from Caddy

Run our production files unchanged on top. Model: `ES:src/e2e/rehearsal/stack.ts` and `public.rehearsal.ts`.

Prove:
1. The kcadm script works, and a second run changes nothing.
2. Page and backend tokens pass. A token without the audience gets 401.
3. `media` serves `/rtc`. `/twirp`, `/` and the `chat` webhook path answer 404.
4. Two browsers exchange text and voice through Caddy under the real CSP.
5. **Forced relay:** patch `RTCPeerConnection` with `iceTransportPolicy: "relay"`, TURN over TLS only. Assert audio arrives and coturn logs an allocation. Do not assert `localType: "relay"`: LiveKit's pairs showed `prflx`.
6. Without the allow rule the same call fails. Another private peer stays denied.
7. Restarting our project leaves the stub's containers running.

A runner can reach container IPs directly, so an unforced call does not prove that the host publishes 7882. Check the published ports separately. This sandbox has no Docker daemon.

## 6. Risks
- ES files need six changes: Caddyfile, subnet, coturn rule, CSP setting, realm file, live realm.
- Browsers see LiveKit's private IP. Check for local-network prompts.
- This session did not test coturn 4.19.2. CI must confirm C.

**Only the human can:** give the domain and public IP. Add DNS A records `chat` and `media`. Open the provider firewall. Confirm the server runs current ES files, its free memory, and that the subnet is free. Approve the ES changes and an outage time. Run the scripts on the server. Test from a mobile network.
