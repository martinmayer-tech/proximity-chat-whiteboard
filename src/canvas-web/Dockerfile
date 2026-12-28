# Bases pin digests from the ECR public mirror. Dependabot proposes updates (ADR-0086).
FROM public.ecr.aws/docker/library/node:22-alpine@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400 AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY src/board-model/package.json src/board-model/
COPY src/proximity-model/package.json src/proximity-model/
COPY src/proximity-client/package.json src/proximity-client/
COPY src/canvas-web/package.json src/canvas-web/
RUN pnpm install --frozen-lockfile --filter canvas-web...
COPY tsconfig.base.json ./
COPY src/board-model src/board-model
COPY src/proximity-model src/proximity-model
COPY src/proximity-client src/proximity-client
COPY src/canvas-web src/canvas-web
# Build-time page settings (ADR-0035). The sync URL is required (ADR-0086). An empty authority means no sign-in.
ARG VITE_SYNC_URL=""
ARG VITE_OIDC_AUTHORITY=""
ARG VITE_OIDC_CLIENT_ID="canvas-web"
# Both empty means no voice (ADR-0103).
ARG VITE_PROXIMITY_URL=""
ARG VITE_LIVEKIT_URL=""
ENV VITE_SYNC_URL=$VITE_SYNC_URL VITE_OIDC_AUTHORITY=$VITE_OIDC_AUTHORITY VITE_OIDC_CLIENT_ID=$VITE_OIDC_CLIENT_ID VITE_PROXIMITY_URL=$VITE_PROXIMITY_URL VITE_LIVEKIT_URL=$VITE_LIVEKIT_URL
# A deployable page names its sync server, so its CSP never falls back to any host (ADR-0086).
RUN test -n "$VITE_SYNC_URL" || { echo "set VITE_SYNC_URL" >&2; exit 1; }
# With one address alone, the page's policy would block voice.
RUN { test -n "$VITE_PROXIMITY_URL" && test -n "$VITE_LIVEKIT_URL"; } || test -z "$VITE_PROXIMITY_URL$VITE_LIVEKIT_URL" || { echo "set both VITE_PROXIMITY_URL and VITE_LIVEKIT_URL, or neither" >&2; exit 1; }
RUN pnpm --filter canvas-web run build

# The unprivileged image runs nginx as user 101 with its pid and temp files in /tmp.
FROM public.ecr.aws/nginx/nginx-unprivileged:1.29-alpine@sha256:0c79d56aee561a1d81c63f00eee5fb5fe29279560cdc55e91425133104c7fbe6
COPY src/canvas-web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/src/canvas-web/dist /usr/share/nginx/html
USER 101
EXPOSE 5173
