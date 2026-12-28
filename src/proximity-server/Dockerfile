# Bases pin digests from the ECR public mirror (ADR-0086).
FROM public.ecr.aws/docker/library/node:22-alpine@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400 AS deps
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY src/proximity-model/package.json src/proximity-model/
COPY src/proximity-server/package.json src/proximity-server/
RUN pnpm install --frozen-lockfile --prod --filter proximity-server...

FROM public.ecr.aws/docker/library/node:22-alpine@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app /app
COPY src/proximity-model/src src/proximity-model/src
COPY src/proximity-server/src src/proximity-server/src
USER node
WORKDIR /app/src/proximity-server
EXPOSE 1300
CMD ["node", "--experimental-strip-types", "src/main.ts"]
