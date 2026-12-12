## Parallelism

- The run took the light track inline. Two units touched different files in turn.
- The validation clean clone ran in the background.

## Self-corrections

Self-corrections: 3.

- REQ-001 AC-2 first expected close code 4413. The existing refusal test showed code 1000 with the reason. Avoidable: read the neighbouring test first.
- A design sentence passed 25 words. Avoidable with a prose check before the commit.
- `api-index.md` passed its word limit twice. Two trims fixed it, and one commit waited on the docs hook. Avoidable by counting words first.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: read the existing tests for the same behaviour before writing the criteria.
- P2: none.
- P3: none.
- P4: none.
