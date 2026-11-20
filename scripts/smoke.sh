#!/usr/bin/env bash
# M0 end-to-end smoke test: starts every service against the dev database and checks
# health, the admin crawl, and the crawler → worker handoff through graphile-worker.
# Usage: pnpm db:up && pnpm smoke
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; . ./.env; set +a

logs=$(mktemp -d)
pids=()
cleanup() { for p in "${pids[@]}"; do kill "$p" 2>/dev/null || true; done; }
trap cleanup EXIT

psql_dev() { docker compose -f infra/docker-compose.dev.yml exec -T postgres psql -U tadpole -d tadpole -qAt "$@"; }
check() { if [[ "$2" == *"$3"* ]]; then echo "ok   $1"; else echo "FAIL $1: $2"; exit 1; fi; }

pnpm db:migrate >/dev/null
(cd services/crawler && go build -o bin/crawler ./cmd/crawler)
(cd apps/web && pnpm build >/dev/null)

services/crawler/bin/crawler >"$logs/crawler.log" 2>&1 & pids+=($!)
(cd apps/applybot && exec node src/server.ts) >"$logs/applybot.log" 2>&1 & pids+=($!)
(cd apps/worker && exec node src/index.ts) >"$logs/worker.log" 2>&1 & pids+=($!)
(cd apps/web && BLOB_FS_ROOT="$PWD/../../.blobs" exec pnpm next start --port 3000) >"$logs/web.log" 2>&1 & pids+=($!)

for _ in $(seq 1 30); do curl -sf localhost:3000/api/health >/dev/null && break; sleep 1; done

check "web /api/health" "$(curl -s localhost:3000/api/health)" '"ok":true'
check "crawler /healthz" "$(curl -s localhost:8081/healthz)" '"ok":true'
check "applybot /healthz" "$(curl -s localhost:8082/healthz)" '"ok":true'
check "admin crawl rejects no token" "$(curl -s -o /dev/null -w '%{http_code}' -X POST localhost:8081/admin/crawl)" 401

psql_dev -c "INSERT INTO companies (id,name,ats_type,board_slug) VALUES ('smoke','Smoke','workday','smoke') ON CONFLICT DO NOTHING"
check "admin crawl runs" "$(curl -s -X POST -H "Authorization: Bearer $CRAWLER_ADMIN_TOKEN" \
  -d '{"companyIds":["smoke"],"wait":true}' localhost:8081/admin/crawl)" '"companies":1'

hash=$(printf 'a%.0s' $(seq 1 64))
psql_dev -c "SELECT graphile_worker.add_job('job_enrich', json_build_object('jobId','smoke','contentHash','$hash'), job_key => 'enrich:smoke')"
for _ in $(seq 1 20); do grep -q "job_enrich is not implemented" "$logs/worker.log" && break; sleep 0.5; done
check "worker ran job_enrich" "$(cat "$logs/worker.log")" "job_enrich is not implemented"

psql_dev -c "DELETE FROM crawl_runs WHERE id IN (SELECT crawl_run_id FROM crawl_results WHERE company_id='smoke'); DELETE FROM companies WHERE id='smoke'"
echo "all smoke checks passed (logs in $logs)"
