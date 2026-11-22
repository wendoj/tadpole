#!/usr/bin/env bash
# Crawls one ATS's companies on a locally running crawler and prints what it stored.
# Usage: scripts/crawl-one.sh workday
set -euo pipefail
cd "$(dirname "$0")/.."
ats="${1:?usage: scripts/crawl-one.sh <ats_type>}"
case "$ats" in greenhouse | lever | ashby | workday) ;; *) echo "unknown ats_type: $ats" >&2; exit 2 ;; esac
set -a; . ./.env; set +a
psql() { docker compose -f infra/docker-compose.dev.yml exec -T postgres psql -U tadpole -d tadpole "$@"; }

ids=$(psql -Atc "SELECT coalesce(json_agg(id), '[]') FROM companies WHERE enabled AND ats_type = '$ats'")
if [ "$ids" = "[]" ]; then
  echo "no enabled $ats companies; run pnpm seed first" >&2
  exit 1
fi
curl -sf -X POST -H "Authorization: Bearer $CRAWLER_ADMIN_TOKEN" \
  -d "{\"companyIds\":$ids,\"wait\":true}" "${CRAWLER_URL:-http://localhost:8081}/admin/crawl"
echo
psql -c "SELECT c.name, count(j.*) AS jobs,
                count(j.*) FILTER (WHERE 'GB' = ANY(j.country_codes)) AS uk,
                count(j.*) FILTER (WHERE j.closes_at IS NOT NULL) AS with_deadline
         FROM companies c LEFT JOIN jobs j ON j.company_id = c.id
         WHERE c.ats_type = '$ats' GROUP BY c.name ORDER BY c.name"
