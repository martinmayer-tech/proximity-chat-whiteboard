---
title: "Discovery - 0000092-relay-peer-limits"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000092-relay-peer-limits

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with seventy shipped features` |
| Git pre-flight | `feat/0000092-relay-peer-limits, at origin/main fd74504 after PR 90` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.70.0`.
- Constraining ADRs: ADR-0004 (no Docker daemon here), ADR-0065 (relay), ADR-0069 (short-lived credentials), ADR-0073 (relay TLS), ADR-0080, ADR-0088.
- The scan of 2026-12-25 found these facts:
  - The Compose relay runs on the host network with `-n`, so it loads no config file.
  - It sets no `denied-peer-ip`, no quota, and leaves TCP relay on.
  - A signed-in person gets relay credentials from `/api/v1/turn`, so any account can ask for a permission to any peer address.
- CI runs its own relay with `--relay-ip=127.0.0.1` and `--allow-loopback-peers`. The browser suites relay through 127.0.0.1.
- Browsers ask for UDP relay only. `turn:...?transport=tcp` is TCP from the client to the relay, which `no-tcp-relay` leaves on.
- A person holds up to 8 voice links, and each link may allocate once per TURN URL.
- Open backlog: this row clears 0000092. Others wait for their rows.
- Repo instructions: None.
