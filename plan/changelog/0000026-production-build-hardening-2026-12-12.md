# Changelog (0000026-production-build-hardening, 12 Dec 2026)

**Feature:** Production build hardening
**Version:** 0.12.0
**PR:** [#13](https://github.com/martinmayer-tech/proximity-chat-whiteboard/pull/13). The north-star skill sets the link in its post-merge commit

## What changed

- The `canvas-web` build writes a Content-Security-Policy into the page as a meta tag (ADR-0017).
- The policy allows scripts and styles from the page origin only, with no eval and no inline script.
- `connect-src` names the sync server and the OIDC provider from the build settings.
- nginx sends `frame-ancestors 'none'`, so no other site can frame the page.
- `main.tsx` imports `pixi.js/unsafe-eval`, so PixiJS draws without eval.
- `window.__board` and `window.__voice` exist on the dev server only. Production bundles hold neither name (ADR-0018).
- The e2e suite gains a `vite preview` server on port 4173 for the production build.

## Why

The next goal in the north star asks for a Content-Security-Policy and no test hooks before a hosted deployment. The nginx server sent no security headers (S-010). Every build also exposed both test hooks (S-008, S-1002).

## Deviations

- The policy drops `data:` and `blob:` from `img-src` and `worker-src`. The built page works without them.

## Validation results

- 143 tests pass in a clean clone, with 4 PostgreSQL tests skipped for no database: 36 `board-model`, 45 `canvas-web` unit, 35 `sync-server`, 27 end-to-end.
- The built page drew, added, and synced a note with no policy violation.
- Mutation runs confirmed the tests catch a missing PixiJS eval swap and a missing dev guard.
- The security review found no critical or high issue. The feature mitigates S-008, S-010, and S-1002.

## Skipped phases

None
