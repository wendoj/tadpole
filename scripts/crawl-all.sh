#!/usr/bin/env bash
# Triggers an admin crawl of every enabled company on a locally running crawler and waits for it.
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; . ./.env; set +a
ids=$(docker compose -f infra/docker-compose.dev.yml exec -T postgres \
  psql -U tadpole -d tadpole -Atc "SELECT coalesce(json_agg(id), '[]') FROM companies WHERE enabled")
curl -sf -X POST -H "Authorization: Bearer $CRAWLER_ADMIN_TOKEN" \
  -d "{\"companyIds\":$ids,\"wait\":true}" "${CRAWLER_URL:-http://localhost:8081}/admin/crawl"
echo
