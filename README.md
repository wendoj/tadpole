# tadpole

An open-source job crawler your AI agent can drive. It crawls employers' own job boards on your machine, lets Claude search them over MCP, and applies with your approval.

The design is in [docs/SPEC.md](docs/SPEC.md). The repo has finished phase **P0** (cleanup). The local SQLite store and the `tadpole` CLI arrive in P1, and MCP in P2.

## Layout

| Path                | What                                                                 |
| ------------------- | -------------------------------------------------------------------- |
| `cmd/tadpole`       | The binary                                                           |
| `internal/`         | Crawler, sources, normalization, rate limiting, store                |
| `tools/nocomments`  | The no-comments lint for Go and SQL                                  |
| `web/`              | tadpole.work: Next.js static export, grayscale wireframes            |
| `seeds/`            | Employer seed lists                                                  |

## Run it

Needs Go 1.27. Until P1 lands, the crawler still writes to Postgres (`DATABASE_URL`, schema in `internal/store/pgschema`).

```sh
cp .env.example .env
go run ./cmd/tadpole
```

The site needs Node 24 and pnpm 10:

```sh
cd web && pnpm install && pnpm dev
```

## Checks

```sh
make lint   # go vet, gofmt, no-comments (Go, SQL, TS, CSS), biome
make test   # go test -race
```

## License

[AGPL-3.0](LICENSE).
