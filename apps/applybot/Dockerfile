# Build from the repo root: docker build -f apps/applybot/Dockerfile .
# M6 switches the runtime image to mcr.microsoft.com/playwright when browser automation lands.
FROM node:24-slim AS base
RUN npm i -g pnpm@10.34.9
WORKDIR /repo

FROM base AS prune
COPY . .
RUN pnpm dlx turbo@2.11.13 prune @tadpole/applybot --docker

FROM base AS deps
COPY --from=prune /repo/out/json/ .
RUN pnpm install --frozen-lockfile --prod
COPY --from=prune /repo/out/full/ .

FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /repo
COPY --from=deps --chown=node:node /repo .
USER node
WORKDIR /repo/apps/applybot
EXPOSE 8082
CMD ["node", "src/server.ts"]
