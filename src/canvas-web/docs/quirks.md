---
title: "Quirks - canvas-web"
summary: "Behaviour that differs from what a reader might expect from the code."
---
# Quirks

- The note editor is a DOM textarea over the note. PixiJS has no text field. Enter without Shift and blur commit the text. Escape cancels the edit.
- `window.__board` exists in every build. No build flag gates it. Tests depend on it, so production builds expose it too.
- `main.tsx` does not wrap the app in React StrictMode. This avoids a second PixiJS initialisation in development.
- The bundle is about 620 kB, because PixiJS is not code-split. The main chunk measures 621,237 bytes.
- canvas-web owns one IndexedDB database per board name. `data-contract.md` describes it. Nothing clears an old copy.
- With the sync socket down, the page still shows the offline copy and the connection banner.
- Vite bakes the OIDC settings into the build. The Compose image targets `http://localhost:8080`, so open the page from the same machine.
- The sign-in suite runs from its own config, `playwright.auth.config.ts`, on ports 1235 and 5174. It needs a running Keycloak and `KEYCLOAK_ADMIN_PASSWORD`.
- Remote cursors render as DOM elements in the overlay, not in PixiJS. The label sets each name as text content, so the browser never parses it as HTML.
- Two people can share a cursor colour, because `colourForUser` maps every id onto 12 colours.
- The "(muted)" label comes from CSS on `data-voice="muted"`. The label text content stays the name.
- `window.__voice` exists in every build, like `window.__board`.
- Vite bakes `VITE_ICE_SERVERS` into the build. Compose passes an empty value, so voice works only where two browsers can reach each other directly.
- A failed signalling step leaves that peer connection unconnected. Leaving and joining voice again retries it.
- Both Playwright configs launch Chromium with a fake microphone and no permission prompt. The voice tests rely on these flags.
