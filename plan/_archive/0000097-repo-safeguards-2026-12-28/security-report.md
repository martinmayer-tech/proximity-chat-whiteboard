---
title: "Security Report - 0000097-repo-safeguards"
summary: "Review of the CI safeguards: what each check misses, and what it can reach."
---
# Security report - 0000097-repo-safeguards

Critical: 0 | High: 0 | Medium: 1 | Low: 1

## What the agent checked

- **Allowed values:** two exact values pass, and no file, folder, or commit is exempt.
- **Log:** the scan hides each value that it finds.
- **Image:** a digest pins it. It runs with no network and can't write to the repository.
- **Rights:** both jobs hold read access to the code and nothing more.
- **Ruleset:** it has no bypass, and only GitHub Actions can report its checks.

## Open

- **Medium, for the owner:** `main` has no protection, and GitHub's secret scanning is off. The steps are in `.github/rulesets/README.md`.
- **Low:** a pull request can change the workflow that checks it. No rule stops that, so whoever merges must read workflow changes.
