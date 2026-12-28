# Quirks

- Local checks run on the host toolchain, not in Docker. The build session has no Docker daemon. CI builds the images (ADR-0004).
- Each image uses a `Dockerfile.dockerignore` beside its Dockerfile, not a root `.dockerignore`. The `gate-write` hook does not match extensionless dot files in the design paths.
- The repo has no `.npmrc`. The `gate-write` hook blocks it for the same reason. The `engines` field in `package.json` states the Node.js range instead.
- Local storage tests run on a host PostgreSQL 16 cluster. User `postgres` starts it, because `initdb` refuses to run as root.
- Local sign-in tests run Keycloak 26.4 from its release archive on Java 21. The session has no Docker daemon.
- Compose needs `KEYCLOAK_ADMIN_PASSWORD`, `WHITEBOARD_BACKEND_SECRET`, and `LIVEKIT_API_SECRET` in the environment (ADR-0102). It refuses to start without them, so the repo holds no secret.
- Each account opens a mail link before its first sign-in. The local stack catches all mail at `http://localhost:8025` (ADR-0094).
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`, and `SMTP_STARTTLS` name another mail server. If it needs a password, set it in the Keycloak admin console, under **Realm settings**, **Email**.
- Keycloak reads the realm file, the `SMTP_*` values, and `KEYCLOAK_ADMIN_PASSWORD` only for an empty volume. Later, change the realm and the password in the admin console.
- The volume `keycloakdata` holds every account. If you delete it, people return with other ids and lose their boards. The `sync-server` quirks file shows how to set an owner again.
- The CI compose job sets `AUTH_DISABLED=true`, because its storage smoke client has no token. The e2e job tests sign-in.
- `pnpm run lint` runs ESLint from the root over every component, with zero warnings allowed (ADR-0013). Rules that need type information stay off. `tsc` checks types.
- The baseline command installs dependencies first, because a clean clone has no `node_modules`.
- The end-to-end suites read `PW_CHROMIUM_PATH` where the Chromium bundled with Playwright is absent. In the build session it is `/opt/pw-browsers/chromium`.
- Each Yjs map overwrite keeps a tombstone. 30,000 overwrites add about 13.8 MiB of heap. The history reset bounds it (ADR-0077, ADR-0078).
