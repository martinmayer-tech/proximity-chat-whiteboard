---
title: "ADR 0097: Repository safeguards"
summary: "CI audits libraries and scans for secrets. The human imports a ruleset file and turns on GitHub's scanning."
status: "accepted"
component: "canvas-web"
version: "0.80.0"
---
# ADR-0097 - Repository safeguards

**Feature:** 0000097-repo-safeguards
**Decided by:** agent
**Date:** 2026-12-28T02:39:01Z

## Context

The security scan of 2026-12-25 found a public repository with no branch protection, no secret scanning, and no library audit. The pack rules say that the agent never changes repository settings, so the agent can't finish that part.

## Decision

- CI runs `pnpm audit` and fails at high or critical. It counts lower ones, and Dependabot proposes their fixes.
- CI runs Gitleaks on the full history, and allows two exact made-up test values.
- An override moves `hono` to 4.13.26, which clears the one low advisory.
- `.github/rulesets/main.json` holds the ruleset, with no bypass. The human imports it and turns on secret scanning, push protection, and Dependabot security updates.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Change the settings through the API | Done in one step | The pack rules reserve settings for the human | The agent stays in its role |
| Fail the audit at any level | Strictest | A low advisory in a test tool would stop every merge | Dependabot covers the rest |
| Allow all test files in the scan | Short file | A real token pasted into a test would pass | Exact values keep the check whole |
| Let admins bypass the ruleset | Dependabot pull requests could merge | The agent works with an admin's access, so it would bypass too | The human can turn the ruleset off for a while |

## Consequences

**Positive:** a serious library fault or a secret stops a pull request.

**Negative:** `main` stays unprotected until the human imports the ruleset. The Dependabot pull requests can't merge under it as they are, because `squash-before-main` refuses their branches.

**Risks:** a registry or image outage fails a job. A new run fixes it.
