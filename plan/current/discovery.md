---
title: "Discovery - 0000042-presence-ownership"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000042-presence-ownership

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with twenty-two shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, reset to origin/main after PR 24` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.22.0`. `sync-server` is at `0.16.0`, and `board-model` at `0.9.0`.
- Constraining ADRs (unless superseded): ADR-0008 (stamped presence), ADR-0009 (signal relay), ADR-0022 (agent tokens), and ADR-0028 (pass 2 rows).
- Pass 2 probes against a real `sync-server` found these:
  - Mallory set her awareness client id to Alice's. The server stamped Mallory's user on that id, and Carol saw Alice's presence turn into Mallory's.
  - Mallory's signal to Carol arrived with `from` set to Alice's client id.
  - When Mallory cleared her state, Alice vanished for Carol.
  - An awareness state of `5`, `"str"`, or `true` made `stampPresence` throw. Hocuspocus closed that connection and printed two stack traces outside pino.
  - A read-only agent set `voice: { muted: false }`. People saw the agent in voice, and its offer reached a person.
- Causes:
  - `presence.ts` binds the first client id per connection, but never checks if another connection holds it.
  - Hocuspocus moves an id's owner to the latest sender.
  - `stampPresence` uses `in` on its input with no type check.
  - The stamp keeps `voice` for agents.
- Hocuspocus passes the document to `beforeHandleAwareness`, so the hook can see each connection's client ids.
- Open backlog: 0000033, 0000037 to 0000040, and 0000047 to 0000054. Backlog 0000053 (presence colour check) stays apart.
