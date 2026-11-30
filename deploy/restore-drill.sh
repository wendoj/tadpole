#!/bin/sh
set -eu
cd "$(dirname "$0")"
scratch=$(mktemp -d)
chmod 755 "$scratch"
trap 'rm -rf "$scratch"' EXIT
docker compose run --rm -v "$scratch:/restore" litestream restore -o /restore/tadpole.db /data/tadpole.db
docker run --rm -v "$scratch:/restore:ro" keinos/sqlite3:3.46.1 sqlite3 "file:/restore/tadpole.db?immutable=1" \
  "PRAGMA integrity_check; SELECT 'companies', count(*) FROM companies; SELECT 'open jobs', count(*) FROM jobs WHERE status = 'open'; SELECT 'licenses', count(*) FROM licenses;"
echo "restore drill passed"
