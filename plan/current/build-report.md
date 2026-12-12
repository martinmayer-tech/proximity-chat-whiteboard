# Build report - 0000022-workspace-eslint

## Parallelism

- The run took the light track. Every phase ran inline in the agent's own context, with no subagent.
- The baseline suite ran in the background during P0.

## Self-corrections

Self-corrections: 3.

- The consistency check found U1 alone in its batch with no sequential reason. One edit fixed it.
- The docs ship check found a version history line and a heading the manifest does not list. One edit fixed each.
- The backlog entry 0000014 folder stayed in place at the P0 pull-in. P3 deleted it and rebuilt the index.

## Stops and rework

- Stops: none.
- Rework: the baseline ran three times. The first clean clone had no `node_modules`. The second found no Chromium at the bundled path. The third set `PW_CHROMIUM_PATH` and passed. `product.yml` and `docs/quirks.md` now record both.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: delete a pulled-in backlog folder in the same commit as the brief.
- P1: none.
- P2: none.
- P3: none.
- P4: none.
