#!/bin/bash
# Saves a copy of the database in ~/backups, and deletes copies older than two weeks.
# To go back to one, run this from the server folder with the right date:
#   gunzip -c ~/backups/2026-12-19.sql.gz | docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"'
set -euo pipefail
cd "$(dirname "$0")"

mkdir -p ~/backups
file=~/backups/$(date +%F).sql.gz
docker compose exec -T db sh -c 'pg_dump --clean --if-exists -U "$POSTGRES_USER" "$POSTGRES_DB"' | gzip > "$file.unfinished"
mv "$file.unfinished" "$file"
find ~/backups -name "*.sql.gz" -mtime +14 -delete
