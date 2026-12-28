---
title: "Quirks - canvas-web"
summary: "Behaviour that differs from what a reader might expect from the code."
---
# Quirks

- The note editor is a DOM textarea over the note. PixiJS has no text field. Enter without Shift and blur commit the text. Escape cancels the edit. A commit writes only the person's own change through `beginTextEdit`, so edits that others make while the editor is open survive (ADR-0026). The open editor doesn't show those edits.
- `window.__board` and `window.__voice` exist on the Vite dev server only. A production build drops them (ADR-0018). The e2e suites run on the dev server, so they keep both.
- A press on a note selects it and starts a drag. Delete or Backspace on the focused board canvas deletes the selected note, and no undo exists (ADR-0019).
- The selection stays on its page. Other people don't see it.
- `main.tsx` does not wrap the app in React StrictMode. This avoids a second PixiJS initialisation in development.
- The build splits `react`, `sync`, and `auth` chunks (ADR-0021). PixiJS has no group, because a group pulls its renderer chunks into the first load.
- Two unit tests build the page, so the unit run takes a few seconds longer.
- canvas-web owns one IndexedDB database per board name. `data-contract.md` describes it. Nothing clears an old copy.
- A person removed from a board keeps their offline copy until sign-out. The page hides it, but browser tools can still read it (ADR-0093).
- An invite code stays in the browser history of the person who opened the link. It works once, so the entry admits nobody after the join.
- With the sync socket down, the page still shows the offline copy and the connection banner.
- A refusal banner stays until the page reloads or the board changes. The provider opens no new connection for a refused document on the open socket (ADR-0020).
- The banner never shows the server's reason text. `notices.ts` maps each known reason to a fixed sentence.
- The e2e refusal test opens the dev server at `localhost`. The e2e sync server allows only the `127.0.0.1` origins, so it refuses that page.
- Without WebGL, PixiJS falls back to its 2D canvas renderer, and the board still works. Only a page with no canvas context at all shows the start message.
- The context loss test keeps the `WEBGL_lose_context` extension on `window`, because a lost context returns no extensions.
- Vite bakes the OIDC settings into the build. The Compose image targets `http://localhost:8080`, so open the page from the same machine.
- `PW_CROSS=1` adds Firefox and WebKit projects for the voice mesh, live cursor, and sign-in specs (ADR-0066). The positional specs need Chromium's fake audio file.
- The mute test polls the output level for up to 10 seconds. A busy WebKit runner plays buffered audio for longer than 500 ms after a mute.
- Firefox has no `AudioListener` position or orientation params. `aimListener` and `placeListener` fall back to `setOrientation` and `setPosition`, so the listener jumps instead of gliding.
- Firefox can leave `getStats` unsettled on a link that closes during the read. The `__voice.peers()` hook gives up after a second and skips closed links.
- The relay suite runs from `playwright.turn.config.ts` on ports 1236 and 5175. It needs coturn in `use-auth-secret` mode and its `TURN_SECRET`. The page holds no TURN credential (ADR-0069). A wrong-secret case would need a second coturn, so the suite has none.
- The sign-in suite runs from its own config, `playwright.auth.config.ts`, on ports 1235 and 5174. It needs a running Keycloak and `KEYCLOAK_ADMIN_PASSWORD`. Without Docker, the Keycloak release archive runs with `bin/kc.sh start-dev --import-realm` (ADR-0063).
- Remote cursors render as DOM elements in the overlay, not in PixiJS. The label sets each name as text content, so the browser never parses it as HTML.
- Two people can share a cursor colour, because `colourForUser` maps every id onto 12 colours.
- The "(muted)" label comes from CSS on `data-voice="muted"`. The label text content stays the name.
- The built page carries its Content-Security-Policy in a meta tag, and the dev server sends none (ADR-0017). Only the e2e tests on `vite preview`, port 4173, check the policy.
- `main.tsx` imports `pixi.js/unsafe-eval`. Without it, PixiJS builds shader code with eval, the policy blocks it, and the board canvas never appears.
- Vitest sets `NODE_ENV` to `test`. A Vite build inside a test then keeps `DEV` true, so the bundle test sets `NODE_ENV` to `production` around its build.
- With no `VITE_SYNC_URL`, the policy allows `ws://*:1234` and `wss://*:1234`, to match the fallback sync URL on any host. Only dev and test builds can reach this, because image builds refuse a blank value (ADR-0086).
- Vite bakes `VITE_ICE_SERVERS` into the build. Compose passes an empty value, so voice works only where two browsers can reach each other directly.
- A failed signalling step leaves that peer connection unconnected. Leaving and joining voice again retries it.
- Both Playwright configs launch Chromium with a fake microphone and no permission prompt. The voice tests rely on these flags.
- Each remote `audio` element stays attached but muted. Chromium plays a remote WebRTC stream through Web Audio only while a media element holds it. Removing the element silences the voice.
- With a muted element, the `peers()` audio energy reads 0. Tests read output levels from `levels()` instead.
- The join click makes one unused HRTF panner. It starts the browser's HRTF data load before the first remote voice arrives.
- The listener moves only on an awareness change. A pan with no cursor on the board leaves it where it was.
- A listener with no cursor publishes its listener position only on an awareness change. A pan alone leaves the published position where it was.
- A crowd in one place links each browser to at most 8 voices, paired nearest first (ADR-0067). In a group of more than 9, some people miss the farther voices.
- Chromium gives one browser at most 16 WebGL contexts. Without cleanup, pages after the sixteenth show no board canvas. Every spec in `e2e/` and `e2e-auth/` imports `test` and `expect` from `e2e/boards.ts`. Its auto fixture closes each browser context the test opened.
- The positional spec uses `e2e/fake-voice.ts` as its fake microphone. It writes a 140 Hz sawtooth WAV with a 4 Hz swell. Chromium's default fake microphone beeps in short narrow bursts, which give noisy ear levels.
- The positional spec turns off echo cancellation, gain control, and noise suppression on its pages. All pages share one input file, so echo cancellation would remove the peer's voice. The other two would let the level drift between measurements.
- The voice load spec runs in its own `chromium-voice-load` project, after the `chromium` project ends. With 2 workers, 16 software-drawn pages at once failed to show a canvas (ADR-0071).
- With `TURN_TRANSPORT=tls`, the relay suite offers only `turns:127.0.0.1:5349?transport=tcp` and checks for a `tls` relay. `scripts/test-relay-certs.sh` signs the relay certificate with a one-day test CA and adds the CA to the NSS store, so Chromium checks the chain. A real host needs a trusted certificate (ADR-0073, ADR-0079).
- coturn keeps a live allocation past its credential expiry. A link opened after expiry needs fresh credentials. The relay suite mints 60-second credentials, and CI caps allocations at 30 seconds, so the long relay spec takes about 80 seconds (ADR-0074).
- The page sends each renewed token over its open board socket, so a call and the view outlive the token. If the server closes the socket first, the page rebuilds the board and leaves voice (ADR-0092).
- The registration spec catches mail on port 1025, the default `SMTP_PORT` of the realm file. `SMTP_BIND` sets its address, and CI opens it to the Docker bridge (ADR-0094).
- Keycloak ends the first tab's sign-in as expired about when the mail tab finishes. If a third tab shows the sign-in form, the first tab gets a code that fails its PKCE check. The page then starts sign-in again, and the new session answers with no form (ADR-0094).
- The sign-in suite cuts the realm's access token lifespan to 75 seconds, so every page in it renews early. Run it against a throwaway Keycloak (ADR-0092).
- A voice offer with no answer goes out again every 10 seconds on the same link. The answerer repeats its answer, so a late answer still fits (ADR-0092).
- The grid redraws in a PixiJS ticker callback, before the frame renders. A moved note shifts its container and keeps its drawn text (ADR-0092).

## Relay check needs a relay

`pnpm --filter canvas-web run relay-check` needs a TURN relay at `TURN_HOST` and `TURN_PORT` with `TURN_SECRET`. The unit run leaves it out. CI runs it against its own relay, which opens only 127.0.0.1 (ADR-0089).

## Private relay address

The relay refuses private peers. If a host's own relay address is private, add `--allowed-peer-ip` for that address, or relayed voice fails.
