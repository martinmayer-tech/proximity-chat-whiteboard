---
title: "Event Storming: the edits for the proximity service"
summary: "The exact changes to the Event Storming repository and its server, each with its reason and its undo."
---
# Event Storming: the edits for the proximity service

The Event Storming server needs five file edits and one setting before the [proximity service](README.md) can run beside it. The diffs match that repository at commit `4281d4d` and later, up to a change of the same lines.

These edits prepare the server. From version 0.57.0, the page of Event Storming joins the service through the SDK for voice and chat. Its ADR-0213 records the design. That version already holds the five edits, and its repository owns them (ADR-0107). On it or later, go straight to [Put them on the server](#put-them-on-the-server).

## Apply the edits

1. In a clone of the Event Storming repository on your own computer, make a branch.

   ```sh
   git switch -c proximity-service
   ```

2. Apply the five diffs of this page. Give the path of your clone of the proximity repository. The command must print nothing.

   ```sh
   awk '/^```diff$/{on=1;next} /^```$/{on=0} on' ../proximity/deploy/shared-server/event-storming.md | git apply
   ```

   If it reports a patch that doesn't apply, nothing changed. Make that edit by hand.

3. Run that repository's tests, and merge the branch as you always do. Don't edit the files on the server only, because its next `git pull` would stop.

## Put them on the server

Check the DNS records of `chat` and `media` first. Caddy asks for both certificates as soon as it starts.

**Deploy every pending release of Event Storming on its own, before you merge these edits.** A release can change the database, and older code may not run on the changed one. The undo is safe only when these edits are the one thing that `git pull` brings.

1. On the server, save a backup, and write down the name that it prints.

   ```sh
   cd /srv/event-storming
   deploy/server/compose.sh exec backup sh /backup.sh now
   ```

2. Write down the running version. The undo needs it.

   ```sh
   git rev-parse --short HEAD
   ```

3. Get the edits.

   ```sh
   git pull
   ```

4. Allow both hosts in the policy of the page. This setting isn't in Git. If the file already has a `VITE_CONNECT_ORIGINS` line, add the four addresses to that line instead.

   ```sh
   echo 'VITE_CONNECT_ORIGINS=https://chat.example.com,wss://chat.example.com,https://media.example.com,wss://media.example.com' >> deploy/server/.env
   ```

5. Build before the outage, so that it stays short.

   ```sh
   deploy/server/compose.sh build
   ```

6. **The outage starts here.** Docker can't change the subnet of a network in use, so stop the app. Never add `-v`, because it deletes the databases.

   ```sh
   deploy/server/compose.sh down
   ```

7. Start the app. The outage ends when the command does.

   ```sh
   deploy/server/compose.sh up -d --wait
   ```

8. Check the subnet. The command must print `172.30.90.0/24`.

   ```sh
   docker network inspect -f '{{(index .IPAM.Config 0).Subnet}}' event-storming-server_default
   ```

9. Check the relay. The command must print both addresses that it allows, and `--no-tcp-relay`.

   ```sh
   deploy/server/compose.sh config | grep -E 'allowed-peer|no-tcp-relay'
   ```

10. Sign in to the app, and open a board. If this version still has its old voice, test that between two people. A version that uses the service has no voice until you install it. Then go on with step 3 of the [install steps](README.md#install).

If step 7 fails, follow "Undo everything" at the end of this page.

## The edits

### 1. Two public hosts

**Reason:** Caddy owns port 443, so it must pass the two new names on. The blocks keep the webhook, the health check, and the admin API of LiveKit private.

The `log` lines hide the audio token in every log line of Caddy. Without them, Caddy logs the token of each person who joins while LiveKit is down. That log belongs to the whole server, so the lines go into the global options.

```diff
diff --git a/deploy/server/Caddyfile b/deploy/server/Caddyfile
--- a/deploy/server/Caddyfile
+++ b/deploy/server/Caddyfile
@@ -3,6 +3,14 @@
 	email {$ACME_EMAIL}
 	https_port {$HTTPS_PORT:443}
 	{$CADDY_GLOBAL_OPTION}
+	# Hides the audio token of the media host in every log line.
+	log {
+		format filter {
+			request>uri query {
+				replace access_token REDACTED
+			}
+		}
+	}
 }

 (common) {
@@ -39,3 +47,25 @@ auth.{$DOMAIN} {
 turn.{$DOMAIN} {
 	respond 404
 }
+
+# The two public hosts of the proximity service.
+chat.{$DOMAIN} {
+	header Strict-Transport-Security "max-age=31536000"
+	# LiveKit calls the webhook inside Docker, and only Docker asks for the health.
+	@internal path /api/v1/livekit /api/v1/livekit/* /healthz
+	respond @internal 404
+	# Caddy replaces the X-Forwarded-For of a client, and the service trusts the result.
+	reverse_proxy proximity-server:1300
+}
+
+media.{$DOMAIN} {
+	header Strict-Transport-Security "max-age=31536000"
+	# Browsers need /rtc only. Every other path, such as the admin API at /twirp, stays private.
+	@rtc path /rtc /rtc/*
+	handle @rtc {
+		reverse_proxy livekit:7880
+	}
+	handle {
+		respond 404
+	}
+}
```

**Undo:** delete both blocks and the `log` lines, then run `deploy/server/compose.sh restart proxy`. The restart closes open connections for a moment.

### 2. A fixed subnet

**Reason:** the relay allows one address, so LiveKit needs one that never changes. Docker gives a fixed address only on a network with a set subnet.

```diff
diff --git a/deploy/server/compose.server.yml b/deploy/server/compose.server.yml
--- a/deploy/server/compose.server.yml
+++ b/deploy/server/compose.server.yml
@@ -166,6 +166,15 @@ services:
       - offsite-state:/state
     restart: unless-stopped

+# A fixed subnet, so the relay can allow the one address of LiveKit in the proximity project.
+# Docker gives out only the lower half, so it never hands that address to another container.
+networks:
+  default:
+    ipam:
+      config:
+        - subnet: 172.30.90.0/24
+          ip_range: 172.30.90.0/25
+
 volumes:
   caddy-data:
   caddy-config:
```

**Undo:** stop the proximity service, delete the lines, and run `down` and `up -d --wait`. This is a second outage. You can also leave the subnet, because it does no harm.

`pnpm rehearse` uses the same subnet, so don't run it on the server itself.

### 3. The relay rule

**Reason:** on some networks, a browser reaches the audio only through coturn. coturn refuses every private address, and LiveKit has one. In tests, relayed audio arrived only with this rule and LiveKit's private address together.

`--no-tcp-relay` keeps the new hole small. Without it, a person with relay access could open a TCP connection to the admin port of LiveKit. The voice of Event Storming relays UDP only, so it loses nothing.

```diff
diff --git a/deploy/coturn/compose.production.yml b/deploy/coturn/compose.production.yml
--- a/deploy/coturn/compose.production.yml
+++ b/deploy/coturn/compose.production.yml
@@ -64,6 +64,10 @@ services:
       # coturn maps its public address to --relay-ip before it checks a peer. The image fills in `$$(...)`.
       - --relay-ip=$$(hostname -i)
       - --allowed-peer-ip=$$(hostname -i)
+      # LiveKit of the proximity project. It is the one other private address that a relay may reach.
+      - --allowed-peer-ip=172.30.90.250
+      # Voice uses UDP. Without this line, a relay user could open TCP connections to LiveKit's admin port.
+      - --no-tcp-relay
       # One person gets 12 relays: six voice links on two TURN URLs. All people share the 41 ports (ADR-0153).
       - --user-quota=12
       - --total-quota=40
```

**Undo:** delete the four lines, then run this command. It ends relayed calls.

```sh
deploy/server/compose.sh up -d --wait --force-recreate coturn coturn-cert-reload
```

Always name both services. `coturn-cert-reload` runs inside the process space of coturn. If you replace coturn alone, it no longer reloads renewed certificates.

### 4. The test of the relay rule

**Reason:** a test of that repository lists each address that the relay allows, so it fails without this edit.

```diff
diff --git a/src/e2e/deploy/turn-production.test.ts b/src/e2e/deploy/turn-production.test.ts
--- a/src/e2e/deploy/turn-production.test.ts
+++ b/src/e2e/deploy/turn-production.test.ts
@@ -59,7 +59,8 @@ describe("0000033 req-001 production override", () => {
   it("0000147 AC-2 and AC-3: coturn relays to its own address, and allows no other private one", () => {
     // Without both settings, coturn answers 403 to two people who both need the relay (ADR-0164).
     expect(override).toContain("- --relay-ip=$$(hostname -i)");
-    expect([...override.matchAll(/- --allowed-peer-ip=(.+)/g)].map((m) => m[1])).toEqual(["$$(hostname -i)"]);
+    expect([...override.matchAll(/- --allowed-peer-ip=(.+)/g)].map((m) => m[1])).toEqual(["$$(hostname -i)", "172.30.90.250"]);
+    expect(override).toContain("- --no-tcp-relay");
   });

   it("0000137 AC-3: one person holds at most 12 relays, and all people fit the relay ports", () => {
```

**Undo:** put the old line back together with edit 3.

### 5. The audience in the realm file

**Reason:** the service accepts only tokens with the audience `proximity-chat`. Keycloak reads this file for a new realm only, so `setup-keycloak.sh` changes the running one. This edit keeps a server that starts from nothing the same.

This diff leaves out the backend's client, so a new server lacks it. Version 0.57.0 of Event Storming lacks it too. That repository can add it in the same way as `sync-server-team`:

- Put the client `event-storming-backend` in the realm file, with the same mapper. Its secret is a variable, such as `${PROXIMITY_CLIENT_SECRET}`.
- Turn on service accounts only. Set `fullScopeAllowed` to false, and give it no extra role.
- Let `setup.sh` make the secret, and pass it to `identity`. The backend already reads `PROXIMITY_CLIENT_SECRET`.
- Add both parts to a running realm with a script like `team-setup.sh`.

Until that repository does all four, run `setup-keycloak.sh` on each new server. It makes a new secret, so replace the old value of `PROXIMITY_CLIENT_SECRET` in the settings of Event Storming.

```diff
diff --git a/deploy/server/realm/eventstorming-realm.json b/deploy/server/realm/eventstorming-realm.json
--- a/deploy/server/realm/eventstorming-realm.json
+++ b/deploy/server/realm/eventstorming-realm.json
@@ -53,6 +53,17 @@
             "id.token.claim": "false",
             "introspection.token.claim": "true"
           }
+        },
+        {
+          "name": "proximity-chat audience",
+          "protocol": "openid-connect",
+          "protocolMapper": "oidc-audience-mapper",
+          "config": {
+            "included.custom.audience": "proximity-chat",
+            "access.token.claim": "true",
+            "id.token.claim": "false",
+            "introspection.token.claim": "true"
+          }
         }
       ]
     },
```

**Undo:** delete the mapper from the file. The running realm keeps its own copy, as the next section shows.

### The setting: the policy of the page

**Reason:** the page tells the browser which servers it may call, and the build fixes that list. Without the four addresses, the browser blocks the service.

**Undo:** delete the four addresses, or the whole line if you added it, from `deploy/server/.env`, then run `deploy/server/compose.sh up -d --build --wait canvas-web`.

## The running realm

The running realm needs two things: an audience on `canvas-web`, and the client `event-storming-backend`. A script of Event Storming adds them, or `setup-keycloak.sh` if it has none. Don't use the existing client `sync-server-team` for the service. It may manage every account, and each call would hand its token to another program.

**Undo:** both do no harm once the service is gone. To remove them:

1. Open a shell in the Keycloak container.

   ```sh
   deploy/server/compose.sh exec identity bash
   ```

2. In that shell, sign in.

   ```sh
   k() { /opt/keycloak/bin/kcadm.sh "$@" --config /tmp/undo; }
   KC_CLI_PASSWORD=$KC_BOOTSTRAP_ADMIN_PASSWORD k config credentials --server http://localhost:8080 --realm master --user admin
   ```

3. Delete the backend's client.

   ```sh
   k delete "clients/$(k get clients -r eventstorming -q clientId=event-storming-backend --fields id --format csv --noquotes)" -r eventstorming
   ```

4. List the mappers of the page's client, and copy the id of `proximity-chat audience`.

   ```sh
   page=$(k get clients -r eventstorming -q clientId=canvas-web --fields id --format csv --noquotes)
   k get "clients/$page/protocol-mappers/models" -r eventstorming --fields id,name --format csv --noquotes
   ```

5. Delete that mapper, then leave.

   ```sh
   k delete "clients/$page/protocol-mappers/models/<the id>" -r eventstorming
   rm /tmp/undo
   exit
   ```

## The firewall of the provider

Open 7881/TCP and 7882/UDP by hand. If you manage the firewall with `deploy/aws/main.tf`, the next `terraform apply` closes them again. To keep them, add both to the list in that file. A test in `src/e2e/deploy/server.test.ts` compares that list with the ports of the app, so it needs the two ports too.

## Undo everything

1. Stop the proximity service, if it runs.

   ```sh
   /srv/proximity/deploy/shared-server/compose.sh down
   ```

2. Delete the `VITE_CONNECT_ORIGINS` line. If it held other addresses before, remove only the four new ones by hand.

   ```sh
   sed -i '/^VITE_CONNECT_ORIGINS=/d' /srv/event-storming/deploy/server/.env
   ```

3. Go back to the version that you wrote down. First list what this takes back. The command must print nothing.

   ```sh
   cd /srv/event-storming
   git diff --name-only <the version from step 2> HEAD -- src/sync-server
   ```

   If it prints a file, another release came along, perhaps with a change of the database. Don't check out the old version. Undo the edits one by one instead, as each section shows.

   If it prints nothing, go back:

   ```sh
   git checkout <the version from step 2>
   ```

4. Stop the app. This is an outage. Never add `-v`.

   ```sh
   deploy/server/compose.sh down
   ```

5. Start the app.

   ```sh
   deploy/server/compose.sh up -d --build --wait
   ```

6. If the old version doesn't start, put the backup back. This loses everything that people saved since then.

   ```sh
   deploy/server/restore.sh <the name of the backup>
   ```

7. Revert the merge in the Event Storming repository. Then run `git switch main` and `git pull` on the server.
