FROM node:22-alpine AS deps
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY src/board-model/package.json src/board-model/
COPY src/sync-server/package.json src/sync-server/
RUN pnpm install --frozen-lockfile --prod --filter sync-server...

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app /app
COPY src/board-model/src src/board-model/src
COPY src/sync-server/src src/sync-server/src
COPY src/sync-server/migrations src/sync-server/migrations
USER node
WORKDIR /app/src/sync-server
EXPOSE 1234
CMD ["node", "--experimental-strip-types", "src/main.ts"]
