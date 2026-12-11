---
title: "Risk Register - Live named cursors"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.4.0"
---
# Risk Register - Live named cursors

**Feature:** 0000004-live-named-cursors
**Version:** 0.4.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | A client claims another person's name on its cursor | medium | high | `sync-server` replaces `user` from the connection context | open |
| R-002 | security | A client floods peers with large or many awareness updates | medium | medium | The 1024-byte cap and the client throttle. A rate cap stays out of scope | open |
| R-003 | security | A name renders as HTML in a peer's page | low | high | Labels use text content only | open |
| R-004 | technical | Cursor labels block clicks on notes | medium | low | Cursors ignore pointer events | open |
| R-005 | technical | A stale cursor stays after a peer leaves | low | medium | Hocuspocus removes a state on disconnect, and the page removes cursors on state removal | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | Hocuspocus 4.10 runs `beforeHandleAwareness` before peers see an update | A client could spoof a name | open |
| A-002 | Playwright opens two browser contexts against one board in CI | The two-person test runs in two pages of one context | open |
