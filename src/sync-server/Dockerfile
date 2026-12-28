# Bases pin digests from the ECR public mirror (ADR-0086).
FROM public.ecr.aws/docker/library/node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS deps
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY src/board-model/package.json src/board-model/
COPY src/sync-server/package.json src/sync-server/
RUN pnpm install --frozen-lockfile --prod --filter sync-server...

FROM public.ecr.aws/docker/library/node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33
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
