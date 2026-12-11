# Security Report - Shared infinite canvas

**Feature:** 0000001-shared-canvas-skeleton
**Version:** 0.1.0

## Summary

**Overall Risk Assessment:** medium
**Components Reviewed:** board-model, sync-server, canvas-web, Compose, app CI workflow
**Review Scope:** all

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | auth | sync-server | No sign-in. Any client that reaches port 1234 reads and writes any board (`src/sync-server/src/server.ts`) | Ship 0000003-oidc-sign-in. Until then Compose publishes ports on 127.0.0.1 only (`docker-compose.yml`) | accepted |
| S-002 | medium | auth | sync-server | Any web page in the browser could open the WebSocket and read boards, since no Origin check existed | `onAuthenticate` refuses an Origin outside `ALLOWED_ORIGINS` (`src/sync-server/src/server.ts`) | mitigated |
| S-003 | medium | config | sync-server | A host run listened on `0.0.0.0` and exposed boards to the local network | `HOST` defaults to `127.0.0.1` (`src/sync-server/src/main.ts`). Compose sets `0.0.0.0` inside the container only | mitigated |
| S-004 | medium | config | sync-server | An unauthenticated client could send very large messages and grow server memory | `websocketOptions.maxPayload` caps a message at 1 MiB (`src/sync-server/src/server.ts`) | mitigated |
| S-005 | low | config | sync-server | A client can still grow one board without limit across many small messages | Add a document size cap with persistence in 0000002-board-persistence | open |
| S-006 | low | injection | board-model | A client can write malformed notes straight into the Yjs map | `listNotes` validates each field and skips malformed notes (`src/board-model/src/notes.ts`) | mitigated |
| S-007 | informational | injection | canvas-web | Note text reaches the page only through PixiJS `Text` and `textarea.value`, never HTML. `colour` must match `^#[0-9a-f]{6}$` before it reaches `style.background` | none | false-positive |
| S-008 | low | data-exposure | canvas-web | `window.__board` exists in production builds and exposes `setNoteText` | It grants nothing beyond the page's own edit rights. Gate it behind a test flag when sign-in ships | accepted |
| S-009 | low | data-exposure | sync-server | Logs hold board names and origins, cut to 70 characters and JSON-escaped by pino. Note text never reaches the logs | none | mitigated |
| S-010 | low | config | canvas-web | The nginx image sends no security headers such as `Content-Security-Policy` (`src/canvas-web/nginx.conf`) | Add a CSP with `connect-src` for the sync URL before any non-local deployment | open |
| S-011 | informational | iac | Compose and CI | `sync-server` runs as the `node` user. The workflow pins actions by commit and grants `contents: read` only. No credentials appear in the repo | none | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| Whole workspace (`pnpm audit`) | lock file at this commit | none | none | none |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Cross-site WebSocket read of boards | A web page opens `ws://127.0.0.1:1234` | sync-server | medium | medium | Origin allowlist | None for browsers. Non-browser local tools still connect |
| Board tampering by a local process | A local client writes to the document | sync-server | low | medium | Local bind, schema validation on read | Sign-in in 0000003 |
| Memory growth | Large or many messages | sync-server | low | medium | 1 MiB message cap | Document size cap |

## Recommendations

1. Ship sign-in (0000003) before any deployment beyond one machine.
2. Add a document size cap with persistence (0000002).
3. Add a Content-Security-Policy to `src/canvas-web/nginx.conf` before a non-local deployment.

No critical or high finding is open.
