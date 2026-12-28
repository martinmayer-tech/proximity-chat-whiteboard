---
title: "Verification Report - 0000097-repo-safeguards"
summary: "Each acceptance criterion checked by running the software."
---
# Verification report - 0000097-repo-safeguards

## What ran

- `pnpm audit` against the npm advisory service, with the fixed lockfile.
- Gitleaks 8.30.1, built from its Go module, on the full history of the branch.
- Gitleaks on a throwaway copy with a made-up GitHub token, added to a test file and then removed.

## Results

| Requirement | Criterion | Outcome | Observation |
|-------------|-----------|---------|-------------|
| REQ-001 | AC-1 audit | verified in part | The audit finds no known fault. No library with a high fault was at hand to see it fail |
| REQ-001 | AC-2 secrets | verified | The scan found the planted token in the earlier commit and exited 1 |
| REQ-001 | AC-3 made-up values | verified | The history passes, and the planted token sat in an allowed test file |
| REQ-002 | AC-1 rules | tested, not applied | A test checks the file. GitHub has not read it yet |
| REQ-002 | AC-2 real checks | verified | The ruleset and the workflows name the same 14 checks |
| REQ-002 | AC-3 steps | tested, not followed | The README names each setting |

## What stays open

The repository settings did not change. `main` has no protection until the owner imports the ruleset. The container image of the scan first runs in the CI of this pull request.
