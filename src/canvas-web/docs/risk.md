---
title: "Risk - canvas-web"
summary: "Risk register rows that affect canvas-web, with their mitigations."
---
# Risk

canvas-web carries a medium risk level. The rows come from `plan/_archive/0000001-shared-canvas-skeleton-2026-12-11/risk-register.md`.

| ID | Risk | Likelihood | Impact | Mitigation | Status |
|---|---|---|---|---|---|
| R-001 | PixiJS has no text field | high | medium | A DOM textarea sits over the note while it edits | open |
| R-002 | End-to-end sync tests flake on timing | medium | medium | Playwright polling, with no fixed sleeps | open |
| R-003 | Any client can open any valid board name | high | medium | 0000003 signs people in, and sync-server checks the token | mitigated |
| R-005 | A client writes malformed notes into the shared map | medium | low | `listNotes` validates each note and skips malformed ones | open |
| P3-R-006 | The sign-in redirect loses the board name | medium | medium | The OIDC state keeps the hash, and the callback restores it | mitigated |
| P4-R-003 | A name renders as HTML in a peer's page | low | high | Labels use text content only | open |
| P4-R-004 | Cursor labels block clicks on notes | medium | low | Cursors ignore pointer events | open |
| P4-R-005 | A stale cursor stays after a peer leaves | low | medium | Hocuspocus removes a state on disconnect, and the page removes its cursor | open |

Assumption A-001 also applies. Headless Chromium renders WebGL through SwiftShader. If it does not, the end-to-end tests need the PixiJS canvas fallback.
