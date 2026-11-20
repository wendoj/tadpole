# tadpole

Internships, placements, spring weeks and graduate schemes matched to your CV. UK first.

The design is in [docs/SPEC.md](docs/SPEC.md). This repo is at milestone **M0** (scaffold): every service runs and talks to the others, and the domain logic arrives in M1 onwards.

## Layout

| Path                                  | What                                                                              | Language   |
| ------------------------------------- | --------------------------------------------------------------------------------- | ---------- |
| `services/crawler`                    | Crawls ATS job boards, normalizes postings, writes jobs, enqueues follow-up tasks | Go         |
| `apps/web`                            | Next.js UI and API                                                                | TypeScript |
| `apps/worker`                         | graphile-worker tasks: enrichment, embeddings, matching, emails                   | TypeScript |
| `apps/applybot`                       | Internal form-filling service (Playwright from M6)                                | TypeScript |
| `packages/db`                         | Drizzle schema and migrations, the single source for the database                 | TypeScript |
| `packages/schema`                     | Zod types, enums and task payloads shared by everything                           | TypeScript |
| `packages/matching`, `llm`, `storage` | Scoring, prompts, blob storage                                                    | TypeScript |

Go and TypeScript share one Postgres database. The crawler reads the Drizzle migrations through sqlc and enqueues worker tasks with `graphile_worker.add_job` in the same transaction that writes the jobs.

## Run it locally

Needs Node 24+, pnpm 10, Go 1.27 and Docker.

```sh
cp .env.example .env
pnpm install
pnpm db:up          # Postgres 17 + pgvector on localhost:5433
pnpm db:migrate     # Drizzle migrations + graphile_worker schema
pnpm seed           # a few companies
pnpm dev            # web :3000, worker, applybot :8082
pnpm crawler:dev    # crawler :8081 (separate terminal)
```

Check it: `curl localhost:3000/api/health` and `curl localhost:8081/healthz`.

## Checks

```sh
pnpm lint && pnpm typecheck
pnpm db:migrate:test && pnpm test   # Vitest + go test, against the tadpole_test database
pnpm codegen:check                  # generated migrations, JSON schema and sqlc code are committed
pnpm smoke                          # starts every service and tests the crawler → worker handoff
```

## Changing the database

1. Edit `packages/db/src/schema/*.ts`. Enum values live in `packages/schema/src/enums.ts`.
2. `pnpm codegen` writes the migration, the JSON schema and the Go query code.
3. `pnpm db:migrate`, then commit everything it generated.
