- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. Three units touched `notes.ts` in turn.
- The validation clean clone ran in the background while the reports took shape.

## Self-corrections

Self-corrections: 4.

- The REQ-003 escapes first held doubled backslashes. A `sed` pass fixed them before the commit.
- `wellFormed` first left `notes.ts` as an export. It became private, so the public API stays the same.
- `architecture-overview.md` passed its word limit. Avoidable by counting words first.
- One P4 command chained the PR request with other steps, and a hook blocked it. Each step then ran on its own.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: compare each roadmap row's verb with what a client can control before writing the design.
- P1: none.
- P2: none.
- P3: none.
- P4: run the PR request as a command on its own.
