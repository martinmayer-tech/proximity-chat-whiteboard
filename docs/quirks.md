# Quirks

- Local checks run on the host toolchain, not in Docker. The build session has no Docker daemon. CI builds the images (ADR-0004).
- Each image uses a `Dockerfile.dockerignore` beside its Dockerfile, not a root `.dockerignore`. The `gate-write` hook does not match extensionless dot files in the design paths.
- The repo has no `.npmrc`. The `gate-write` hook blocks it for the same reason. The `engines` field in `package.json` states the Node.js range instead.
- `pnpm install` turns on the Git hooks in `.githooks`. They refuse a commit or a push that holds a secret. They need gitleaks (`brew install gitleaks`) or a running Docker, and refuse if neither can scan. CI scans again (ADR-0097).
- The hooks in `.githooks` also run those of the planning pack. The setup of the pack turns the scan off, because it points Git at its own hooks. After each run of it, run `pnpm install`. Its `--doctor` then names `core.hooksPath` as a problem, which you can ignore.
- `pnpm run lint` runs ESLint from the root over every component, with zero warnings allowed (ADR-0013). Rules that need type information stay off. `tsc` checks types.
- The baseline command installs dependencies first, because a clean clone has no `node_modules`.
- The end-to-end suites read `PW_CHROMIUM_PATH` where the Chromium bundled with Playwright is absent. In the build session it is `/opt/pw-browsers/chromium`.
