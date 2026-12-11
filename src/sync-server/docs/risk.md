---
title: "Risk: sync-server"
summary: "Lists the risks in the feature risk register that touch sync-server, with their mitigations."
---
# Risk

Rows come from `plan/_archive/0000001-shared-canvas-skeleton-2026-12-11/risk-register.md`.

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|-------------|------------|--------|------------|--------|
| R-003 | security | Any client can open any valid board name with no sign-in | high | medium | Compose binds the host port to 127.0.0.1. Sign-in arrives in feature 0000003-oidc-sign-in | accepted |
| R-005 | security | A client writes malformed notes into the shared map | medium | low | `listNotes` validates each note and skips malformed ones | open |

Until feature 0000003-oidc-sign-in ships, the server admits every client that sends a valid name.
