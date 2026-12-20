#!/bin/bash
# Lets someone open anyone's page, even private ones. Run it from the server folder with their username:
#   bash make-admin.sh phyr
# To take it away again: bash make-admin.sh phyr off
set -euo pipefail
cd "$(dirname "$0")"

admin=true
if [ "${2:-}" = off ]; then admin=false; fi
docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB" -v name="$1" -v admin="$2"' sh "$1" "$admin" <<'SQL'
update profile set admin = :'admin' from "user"
where profile.user_id = "user".id and username = :'name'
returning username, email, admin;
SQL
