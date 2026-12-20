---
title: "Verification Report - 0000086-web-and-container-hardening"
summary: "Each acceptance criterion checked by running the software or reading the files it governs."
---
# Verification report - 0000086-web-and-container-hardening

## What ran

- Tests that read the Dockerfiles, the compose file, the Dependabot config, and the App CI workflow.
- A clean clone run of install, typecheck, lint, unit, e2e, and audit.
- This host has no Docker daemon (ADR-0004). The App CI `compose` job builds and runs the images on the PR.

## Results

| Requirement | Criterion | Method | Outcome | Observation |
|-------------|-----------|--------|---------|-------------|
| REQ-001 | AC-1 missing sync URL | Test reads the Dockerfile and compose file | verified | The check runs before the build, and compose passes a default |
| REQ-001 | AC-2 pinned and unprivileged | Test reads every `FROM` and `image:` line | verified | Each image but Keycloak carries a digest. The web base is `nginx-unprivileged` with `USER 101` |
| REQ-001 | AC-3 locked containers | Test reads the compose services | verified | Both app services set `read_only`, `cap_drop`, `no-new-privileges`, and a `/tmp` tmpfs |
| REQ-001 | AC-3 runtime user | App CI `compose` job | not-verifiable | Needs the PR run. The job now checks `id -u` |
| REQ-002 | AC-1 Dependabot config | Test reads the config | verified | npm, Actions, Docker, and compose, each weekly |
| REQ-002 | AC-2 job timeouts | Test reads each App CI job | verified | All 6 jobs set `timeout-minutes` |
