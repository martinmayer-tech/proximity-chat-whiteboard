# Quirks

- Local checks run on the host toolchain, not in Docker. The build session has no Docker daemon. CI builds the images (ADR-0004).
- Each image uses a `Dockerfile.dockerignore` beside its Dockerfile, not a root `.dockerignore`. The `gate-write` hook does not match extensionless dot files in the design paths.
- The repo has no `.npmrc`. The `gate-write` hook blocks it for the same reason. The `engines` field in `package.json` states the Node.js range instead.
- Local storage tests run on a host PostgreSQL 16 cluster. User `postgres` starts it, because `initdb` refuses to run as root.
