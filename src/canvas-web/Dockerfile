FROM node:22-alpine AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY src/board-model/package.json src/board-model/
COPY src/canvas-web/package.json src/canvas-web/
RUN pnpm install --frozen-lockfile --filter canvas-web...
COPY tsconfig.base.json ./
COPY src/board-model src/board-model
COPY src/canvas-web src/canvas-web
# Build-time page settings (ADR-0035). An empty sync URL means port 1234 on the page host. An empty authority means no sign-in.
ARG VITE_SYNC_URL=""
ARG VITE_OIDC_AUTHORITY=""
ARG VITE_OIDC_CLIENT_ID="canvas-web"
ARG VITE_ICE_SERVERS=""
ARG VITE_ICE_POLICY=""
ENV VITE_SYNC_URL=$VITE_SYNC_URL VITE_OIDC_AUTHORITY=$VITE_OIDC_AUTHORITY VITE_OIDC_CLIENT_ID=$VITE_OIDC_CLIENT_ID VITE_ICE_SERVERS=$VITE_ICE_SERVERS VITE_ICE_POLICY=$VITE_ICE_POLICY
RUN pnpm --filter canvas-web run build

FROM nginx:1.29-alpine
COPY src/canvas-web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/src/canvas-web/dist /usr/share/nginx/html
EXPOSE 5173
