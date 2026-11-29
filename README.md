# tadpole

An open-source job crawler your AI agent can drive. tadpole crawls employers' own job boards (Greenhouse, Lever, Ashby and Workday) into a SQLite database on your machine, so you can search them from the command line, and soon from Claude over MCP.

It never crawls LinkedIn, Indeed or other aggregators. It reads only public applicant tracking system APIs, with per-host rate limits and conditional requests.

## Install

Needs Go 1.27.

```sh
go install github.com/wendoj/tadpole/cmd/tadpole@latest
```

## Use

```sh
tadpole crawl                                   # first run adds the built-in employer list, then crawls it
tadpole search rust --loc london                # full-text search, best match first
tadpole search --seniority intern --country GB  # filters only, newest first
tadpole search "data engineer" --since 7d --remote --json
tadpole discover https://jobs.ashbyhq.com/acme  # add an employer from its careers URL or board slug
tadpole crawl --company acme                    # crawl one employer now
tadpole crawl --watch                           # keep crawling every 3 hours
tadpole companies                               # what is tracked, and when it was last crawled
tadpole doctor                                  # check the local setup
```

Run `tadpole <command> -h` for every flag.

Everything lives in `~/.tadpole` (directory `0700`, database `0600`). Several tadpole processes can share it safely: crawls take leases, so no two processes crawl the same employer at once.

## Configure

Every setting is optional. Environment variables override the defaults:

| Variable              | Default      | Meaning                                       |
| --------------------- | ------------ | --------------------------------------------- |
| `TADPOLE_HOME`        | `~/.tadpole` | Database and raw payload location             |
| `CRAWL_CONCURRENCY`   | `16`         | Employers crawled at once                     |
| `CRAWL_HOST_RPS`      | `2`          | Requests per second to any one host           |
| `CRAWL_WORKDAY_RPS`   | `0.5`        | Requests per second across all Workday tenants |
| `CRAWL_INTERVAL`      | `3h`         | Minimum time between crawls of one employer (`serve`) |

`tadpole serve` runs the scheduled crawler with `/healthz`, `/metrics` and an authenticated `POST /admin/crawl`, and needs `CRAWLER_ADMIN_TOKEN` (16+ characters). The Docker image runs it with data in `/data`.

Workday boards are large, so tadpole fetches full descriptions only for Workday postings whose title reads as early careers. Other Workday postings are stored with their title, location and dates.

## Develop

```sh
pnpm install   # once: installs the commit hooks (commitlint, lint-staged)
make lint      # go vet, gofmt, the no-comments check, biome
make test      # go test -race ./...
```

Code has no comments: `make lint` rejects them in Go, SQL, TypeScript and CSS. Commits follow Conventional Commits, one per complete change.

The site at `web/` is a Next.js static export: `cd web && pnpm install && pnpm dev`.

## License

[AGPL-3.0](LICENSE).
