- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- The run took the light track inline. Four units touched `voice.ts` in turn.
- The validation clean clone ran in the background while the pacing probe ran.

## Self-corrections

Self-corrections: 4.

- A loop over `git add` paths with a variable hit the forced-add hook. Literal paths fixed it.
- A design sentence passed 25 words twice. Avoidable with a prose check before the commit.
- The REQ-004 AC-2 test expected no voice position. Avoidable: read ADR-0011 before writing the check.
- `architecture-overview.md`, `component-registry.md`, and `api-index.md` passed their limits. Avoidable by counting words first.

## Stops and rework

- Stops: none.
- Rework: none.

## Inherited failures

Inherited failures: none.

## Improvement suggestions

- P0: none.
- P1: name the voice position rule in each criterion that reads the voice state.
- P2: run `docs-check.mjs check` before each shared doc commit.
- P3: none.
- P4: none.
