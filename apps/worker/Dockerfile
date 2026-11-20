# Build from the repo root: docker build -f apps/worker/Dockerfile .
FROM node:24-slim AS base
RUN npm i -g pnpm@10.34.9
WORKDIR /repo

FROM base AS prune
COPY . .
RUN pnpm dlx turbo@2.11.13 prune @tadpole/worker --docker

FROM base AS deps
COPY --from=prune /repo/out/json/ .
RUN pnpm install --frozen-lockfile --prod
COPY --from=prune /repo/out/full/ .

# Node 24 runs the TypeScript sources directly (type stripping), so there is no build step.
FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /repo
COPY --from=deps --chown=node:node /repo .
USER node
WORKDIR /repo/apps/worker
CMD ["sh", "-c", "node src/migrate.ts && node src/index.ts"]
