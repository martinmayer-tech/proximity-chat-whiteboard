---
title: "Discovery - 0000097-repo-safeguards"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000097-repo-safeguards

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `src/ beside plan/_archive/ with seventy-seven shipped features` |
| Git pre-flight | `claude/determined-cray-gsbaps, on origin/main after PR 104` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.79.0`.
- Constraining ADRs: ADR-0086 (Dependabot proposals), ADR-0088.
- The GitHub API shows no ruleset and no branch protection. Secret scanning, push protection, and Dependabot security updates read `disabled`.
- `ravintio-north-star/docs/main-ruleset.md` says that the human applies the ruleset, and that the agent never changes repository settings. The row's own text asks for those settings.
- `pnpm audit` finds 1 low advisory: `hono` 4.13.24, which `@modelcontextprotocol/sdk` brings in. Version 4.13.26 fixes it.
- Gitleaks 8.30.1 scanned the 92 commits of `main` in 1.2 seconds. It found 7 matches, all in tests. Six are a token with the payload `{"sub":"test"}` and a made-up signature. One is the sample nonce of the WebSocket standard.
- The history holds no real credential that the scan can find.
- The check `squash-before-main` refuses the branches of Dependabot. Its 14 open pull requests can't pass it.
- Repo instructions: None.
