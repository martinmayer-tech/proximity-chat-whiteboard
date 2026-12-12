---
title: "ADR 0028: Second hunt pass rows"
summary: "The second bug hunt pass found new confirmed bugs. The agent adds six fix rows, puts the server crash first, and files the minor findings in the backlog."
status: "accepted"
component: "-"
version: "0.20.0"
---
# ADR-0028 - Second hunt pass rows

**Feature:** none (roadmap upkeep)
**Decided by:** agent
**Date:** 2026-12-12T09:36:18Z

## Context

The human asked for more exploration with as many subagents as practical. Eight subagents probed each area of pass 2 against real servers, real browsers, and real Yjs replicas. The agent reran the worst probes and saw the same results. Two findings are high. A frame over 1 KiB on the agent event stream stops the whole `sync-server` process. Deletes let a board pass its size cap.

## Decision

- Rows go in order of severity. The server crash comes first, then the size cap, then presence ownership.
- 0000041 event stream guards: the crash, no cap on streams per token, frames the stream ignores, and the token cap race on PostgreSQL.
- 0000055 size cap estimate: delete-heavy updates grow a board to about 3 times the cap. A full board's first sync also passes the 1 MiB frame limit.
- 0000042 presence ownership: one connection can take another's awareness client id, and a primitive awareness state throws. A read-only agent can also join voice and get offers from people.
- 0000036 voice link recovery takes two more voice bugs. Eight links must fit the signal cap, and a page back from the cache must rejoin.
- 0000043 note text schema: embeds, `Y.XmlText`, and lone surrogates.
- 0000044 MCP client hardening: redirects, slow bodies, unchecked bodies, and replies lost on exit.
- 0000045 startup settings: empty `PORT` and `HOST`, the issuer form, and empty build settings.
- 0000046 editor input fixes: input method typing, Delete after an edit, and sign-out on any refusal.
- Low findings and plausible ones go to the backlog: 0000047 to 0000054. Hocuspocus console lines outside pino stay as a quirk.
- The hunt loop counts this as pass 2 of 3. Pass 3 runs after these rows ship.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep 0000036 first | Matches the earlier order | Leaves a one-frame crash open for longer | Severity decides the order |
| One row per component | Fewer runs | `sync-server` would mix a crash fix with settings rules | Each row stays one risk theme |
| Fix the low findings now | Fewer open items | Many small changes with little impact | The backlog keeps them visible |

## Consequences

**Positive:**
- Each confirmed bug gets a test that fails before its fix.

**Negative:**
- Eight runs remain before pass 3.

**Risks:**
- Pass 3 may still find bugs. At the cap, the agent reports them and stops the loop.
