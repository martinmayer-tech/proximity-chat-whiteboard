---
title: "Verification Report - 0000022-workspace-eslint"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000022-workspace-eslint

## What ran

- `pnpm run lint` at the workspace root, on the branch and with a probe file.
- The full suite in a clean clone: install, lint, type checks, unit tests, and end-to-end tests.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 clean workspace | Command run | verified | `pnpm run lint` exited 0 in the working tree and in the clean clone |
| REQ-001 | AC-2 finding fails | Command run | verified | A probe `src/board-model/src/lint-probe.ts` with an unused variable made the command exit 1. The output named the file and `@typescript-eslint/no-unused-vars` |
| REQ-002 | AC-1 step present | File read | verified | `.github/workflows/app-ci.yml:40` holds step `Lint`, which runs `pnpm run lint` after install |
| REQ-002 | AC-2 step passes | CI run | not-verifiable | The PR check runs after the push. P4 waits for it before the merge |
| NFR-001 | Lint under 60 s | Command time | verified | 2.5 s on the host. The CI time comes with the PR check |
| NFR-002 | Zero warnings | Script read | verified | The root script passes `--max-warnings 0` |
