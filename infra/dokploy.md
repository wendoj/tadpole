# Deploying to Dokploy

How tadpole runs on the Hetzner arm64 box (spec §11). Do the steps in order; each ends with a check.

## 1. Accounts and DNS

1. Buy `tadpole.work` and add it to Cloudflare. Point an `A` record for `tadpole.work` at the server, proxied (orange cloud). SSL/TLS mode: **Full (strict)**.
2. Cloudflare R2: create bucket `tadpole-blobs` with **EU jurisdiction**. Create an R2 API token with Object Read & Write on that bucket only. Note the account ID, access key ID and secret.
3. Cloudflare Turnstile: add a widget for `tadpole.work` in invisible mode. Note the site key and secret.
4. Resend: add `tadpole.work`, then add its SPF, DKIM and DMARC records in Cloudflare (DNS only, grey cloud). Wait until Resend shows the domain as verified. Create an API key with sending access only.
5. Google Cloud: OAuth client of type "Web application", redirect URI `https://tadpole.work/api/auth/callback/google`.

## 2. Server

1. Hetzner Cloud Firewall (outside the box, so Docker can't bypass it): allow TCP 22 from your IP only, and TCP 80 and 443 from [Cloudflare's IP ranges](https://www.cloudflare.com/ips/) only. Deny everything else.
2. On the host: `apt install unattended-upgrades` and enable it.

Check: `curl -I http://<server-ip>` from your laptop times out.

## 3. Postgres

Dokploy → project `tadpole` → Create Service → Database → PostgreSQL.

- Docker image: `pgvector/pgvector:pg17`
- Database `tadpole`, user `tadpole`, a generated password.
- No external port, except during seeding (step 6).

Backups: Settings → S3 Destinations → add R2 (endpoint `https://<account-id>.r2.cloudflarestorage.com`, region `auto`, bucket `tadpole-blobs`). Then on the database: Backups → daily, prefix `backups/postgres/`, keep 14.

Check: run a manual backup and see the file in the R2 bucket.

## 4. Applications

Create each as an Application from GitHub `wendoj/tadpole`, branch `main`, build type Dockerfile, build path `/` (the repo root), auto-deploy on. The Docker context must be the repo root too: every Dockerfile prunes the monorepo with turbo, which fails with "Missing `packageManager` field" if it only sees one app's folder. Use the internal Postgres URL Dokploy shows for `DATABASE_URL`.

| Service   | Dockerfile                    | Domain / port                                 |
| --------- | ----------------------------- | --------------------------------------------- |
| `web`     | `apps/web/Dockerfile`         | `tadpole.work`, container port 3000, HTTPS on |
| `worker`  | `apps/worker/Dockerfile`      | none                                          |
| `crawler` | `services/crawler/Dockerfile` | none (internal port 8081)                     |

`applybot` waits for M6.

Deploy `web` first: it is the only service that runs the Drizzle migrations (spec §11.1).

### Environment

Shared by all three:

```
DATABASE_URL=<internal postgres url>
BLOB_DRIVER=r2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=tadpole-blobs
```

`web`, plus build argument `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (the landing page is prerendered with it):

```
BETTER_AUTH_URL=https://tadpole.work
BETTER_AUTH_SECRET=<openssl rand -base64 32>
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
RESEND_API_KEY=
EMAIL_FROM="tadpole <hello@tadpole.work>"
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET=
TURNSTILE_HOSTNAMES=tadpole.work
UPLOAD_IP_KEY=<openssl rand -base64 32>
UPLOADS_PER_IP_PER_DAY=3
CRAWLER_URL=http://<crawler service name>:8081
CRAWLER_ADMIN_TOKEN=<openssl rand -hex 24>
ENABLED_REGIONS=GB
ASSIST_PRICE_LABEL=£6
```

Leave the Stripe settings empty until Assist (M4) ships.

`worker`:

```
LLM_JOBS_PROVIDER=bedrock
LLM_JOBS_MODEL=amazon.nova-lite-v1:0
LLM_CV_PROVIDER=bedrock
LLM_CV_MODEL=eu.anthropic.claude-haiku-4-5-20251001-v1:0
AWS_REGION=eu-west-2
AWS_BEARER_TOKEN_BEDROCK=<the tadpole-bedrock-worker key>
RESEND_API_KEY=
EMAIL_FROM="tadpole <hello@tadpole.work>"
BETTER_AUTH_URL=https://tadpole.work
ENABLED_REGIONS=GB
```

`crawler`:

```
CRAWLER_ADMIN_TOKEN=<same as web>
CRAWL_ENABLED=true
CRAWL_INTERVAL=3h
CRAWL_CONCURRENCY=16
CRAWL_HOST_RPS=2
CRAWL_WORKDAY_RPS=0.5
```

Check: `https://tadpole.work/api/health` returns `{"ok":true,"db":true,"blob":true}`, and the worker log shows `Worker connected and looking for jobs`.

## 5. Uptime

Add a free uptime monitor (for example UptimeRobot) on `https://tadpole.work/api/health`, alerting your email.

## 6. Seed the employers

The service images have no shell, so the seed goes in through `psql` in the Postgres container. Deploy `web` from the same commit first, so its migrations have created every column the seed writes. From the repo on your laptop:

```
node seeds/load.ts --sql | ssh root@<server-ip> \
  'docker exec -i $(docker ps -qf name=<postgres service name>) sh -c "psql -v ON_ERROR_STOP=1 -U \$POSTGRES_USER -d \$POSTGRES_DB"'
```

It runs in one transaction and is safe to repeat.

Check: within one crawl interval, the crawler log shows a run over every company, and the worker log shows `job_enrich` and `job_embed` jobs.

## 7. Test a restore (before launch)

1. Create a second Dokploy Postgres service, `tadpole-restore-test`, with the same image.
2. Database → Backups → Restore the newest backup into it.
3. Open its terminal and run `psql -U tadpole -d tadpole -c 'SELECT count(*) FROM jobs'`. The count should be close to production's.
4. Delete `tadpole-restore-test`.
