---
title: "Risk Register - API edge fixes"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.20.0"
---
# Risk Register - API edge fixes

**Feature:** 0000035-api-edge-fixes
**Version:** 0.20.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | operational | Memory mode holds every board until a restart | medium | low | Memory mode is for tests and local runs, and each board stays under 4 MiB | open |
| R-002 | technical | A test relies on a memory board vanishing | low | low | The full suite runs in P2 and P3 | open |
| R-003 | technical | The fallback takes a path that Hocuspocus needs | low | medium | It covers only `/api/` and `/healthz`. The WebSocket upgrade path stays as before | open |
