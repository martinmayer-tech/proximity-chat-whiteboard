---
title: "Risk Register - Shared infinite canvas"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.1.0"
---
# Risk Register - Shared infinite canvas

**Feature:** 0000001-shared-canvas-skeleton
**Version:** 0.1.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | technical | PixiJS has no text field, so note editing needs another input | high | medium | A DOM text area over the note while it edits | open |
| R-002 | technical | End-to-end sync tests flake on timing | medium | medium | Wait on page state with Playwright polling, never fixed sleeps | open |
| R-003 | security | Any client can open any valid board name with no sign-in | high | medium | Compose binds to 127.0.0.1. Sign-in arrives in 0000003-oidc-sign-in | accepted |
| R-004 | operational | The remote has no `main` branch, so P4 has no PR base | high | high | P4 takes the push or PR stop if `main` is still missing | open |
| R-005 | security | A client writes malformed notes into the shared map | medium | low | `listNotes` validates each note and skips malformed ones | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | Headless Chromium renders WebGL through SwiftShader | End-to-end tests need the PixiJS canvas fallback | open |
| A-002 | CI runners start the servers as Node processes for Playwright | The e2e job needs Compose in CI | open |
