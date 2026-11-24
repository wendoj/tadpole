# Build from the repo root: docker build -f apps/web/Dockerfile .
FROM node:24-slim AS base
RUN npm i -g pnpm@10.34.9
WORKDIR /repo

FROM base AS prune
COPY . .
RUN pnpm dlx turbo@2.11.13 prune @tadpole/web --docker
RUN pnpm dlx turbo@2.11.13 prune @tadpole/db --docker --out-dir out-db

FROM base AS build
COPY --from=prune /repo/out/json/ .
RUN pnpm install --frozen-lockfile
COPY --from=prune /repo/out/full/ .
# The landing page is prerendered, so public keys it renders must exist at build time.
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ENV NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_TURNSTILE_SITE_KEY=$NEXT_PUBLIC_TURNSTILE_SITE_KEY
RUN pnpm --filter @tadpole/web build

# Production install of @tadpole/db alone, for the migration step that runs before the
# server. Workspace packages stay outside node_modules, so Node can run their TypeScript.
FROM base AS migrator
COPY --from=prune /repo/out-db/json/ .
RUN pnpm install --frozen-lockfile --prod
COPY --from=prune /repo/out-db/full/ .

FROM node:24-slim
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build --chown=node:node /repo/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=migrator --chown=node:node /repo /migrator
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
# Web is the only service that runs the Drizzle migrations (spec §11.1).
CMD ["sh", "-c", "node /migrator/packages/db/src/migrate.ts && node apps/web/server.js"]
