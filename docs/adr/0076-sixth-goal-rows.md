---
title: "ADR 0076: Sixth goal rows"
summary: "The human approved a sixth goal for board history compaction and a trusted relay certificate. The agent adds two roadmap rows and sets the north star active."
status: "accepted"
component: "-"
version: "0.61.0"
---
# ADR-0076 - Sixth goal rows

**Feature:** none (roadmap upkeep)
**Decided by:** agent
**Date:** 2026-12-20T03:01:08Z

## Context

The fifth goal shipped. The long soak showed server heap rising in a straight line with edits, about 14 MiB per 30,000 edits. The TLS relay test skips the certificate check. The human approved both follow-ups from the fifth-goal report.

## Decision

- Row 62 compacts or bounds board history in `sync-server`. The long soak gains a check that heap stays flat after warm-up.
- Row 63 makes a test CA at run time and adds it to the trust store that the test Chromium reads. The TLS run drops `--ignore-certificate-errors`.
- Row 62 runs first. It changes server code, and row 63 changes only test setup.
- Any change that drops or rewrites stored board data stops for the human (Hard Limit 4).

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A public certificate | Real browser trust | Needs a domain from the human | The human supplied none |
| Unload idle boards only | Small change | A busy board still grows | The goal covers long, busy sessions |

## Consequences

**Positive:**
- Long sessions hold steady memory, and the relay test proves the certificate chain.

**Negative:**
- Compaction may drop undo history older than its bound.

**Risks:**
- Yjs keeps history in its update format. Compaction must keep clients in sync.
