# Repository settings for the human

The agent never changes repository settings. An owner of the repository turns these on once (ADR-0097). GitHub sometimes renames its pages, so the names can differ a little.

## Protect `main`

1. Open **Settings**, **Rules**, **Rulesets**.
2. Choose **New ruleset**, then **Import a ruleset**, and pick `.github/rulesets/main.json`.
3. Check the list of rules, and choose **Create**.

The ruleset blocks deletes, forced pushes, and direct pushes to `main`. It allows squash merges only, and it requires each CI job of a pull request. It has no bypass, so it also binds the owner. If CI can't run and a fix can't wait, set the ruleset to **Disabled** for that time.

## Turn on scanning

Open **Settings**, **Advanced Security**, and turn on:

- **Secret Protection**, which scans the repository for known kinds of secret.
- **Push protection**, which refuses a push that holds one.
- **Dependabot alerts** and **Dependabot security updates**, which propose fixes for faulty libraries.

## Do the same from a terminal

An owner with the GitHub CLI can run these commands from the repository root:

```sh
gh api repos/{owner}/{repo}/rulesets --input .github/rulesets/main.json
gh api -X PATCH repos/{owner}/{repo} -F 'security_and_analysis[secret_scanning][status]=enabled'
gh api -X PATCH repos/{owner}/{repo} -F 'security_and_analysis[secret_scanning_push_protection][status]=enabled'
gh api -X PUT repos/{owner}/{repo}/vulnerability-alerts
gh api -X PUT repos/{owner}/{repo}/automated-security-fixes
```

## Dependabot pull requests

The check `squash-before-main` refuses the branch names of Dependabot, so its pull requests can't merge as they are. Put the update on a `chore/` branch, or ask the agent to take it as a roadmap row.

## If a CI job changes its name

Change it in `main.json` too, and import the file again. A test fails until both hold the same names. A required check that no job reports blocks every merge.
