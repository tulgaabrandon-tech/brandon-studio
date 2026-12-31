#!/usr/bin/env bash
# BrandOn Studio: push the Supabase side live (functions + new database changes).
#   bash workspace/supabase/deploy.sh            deploy functions and apply new migrations
#   bash workspace/supabase/deploy.sh functions  only the functions
#   bash workspace/supabase/deploy.sh db         only the migrations
#
# Auth: in a Claude cloud session on the "brandon-studio" environment, the network proxy adds the saved
# Supabase token by itself. Anywhere else, set SUPABASE_ACCESS_TOKEN first.
# A migration is applied when no migration with the same name exists on the live database yet.
set -euo pipefail
REF=ievncrvmjilpcybekxoe
API="https://api.supabase.com/v1/projects/$REF"
DIR="$(cd "$(dirname "$0")" && pwd)"
AUTH=()
if [ -n "${SUPABASE_ACCESS_TOKEN:-}" ]; then AUTH=(-H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN"); fi
WHAT="${1:-all}"

deploy_fn(){ # name verify_jwt
  local name="$1" jwt="$2" out
  out=$(curl -sS -m 120 -w '\n%{http_code}' "${AUTH[@]}" -X POST "$API/functions/deploy?slug=$name" \
    --form-string "metadata={\"entrypoint_path\":\"index.ts\",\"name\":\"$name\",\"verify_jwt\":$jwt}" \
    -F "file=@$DIR/functions/$name/index.ts;filename=index.ts")
  local code="${out##*$'\n'}"
  if [ "$code" != "201" ] && [ "$code" != "200" ]; then echo "Deploy of $name failed (HTTP $code): ${out%$'\n'*}" >&2; exit 1; fi
  echo "Deployed $name (JWT check: $jwt)"
}

apply_migrations(){
  local remote f name body code
  remote=$(curl -sS -m 30 "${AUTH[@]}" "$API/database/migrations")
  for f in "$DIR"/migrations/*.sql; do
    [ -e "$f" ] || continue
    name=$(basename "$f" .sql); name="${name#*_}"
    if printf '%s' "$remote" | python3 -c "import json,sys; sys.exit(0 if any(m.get('name')==sys.argv[1] for m in json.load(sys.stdin)) else 1)" "$name"; then
      echo "Already applied: $name"; continue
    fi
    body=$(python3 -c "import json,sys; print(json.dumps({'query':open(sys.argv[1]).read(),'name':sys.argv[2]}))" "$f" "$name")
    code=$(curl -sS -m 120 -o /dev/stderr -w '%{http_code}' "${AUTH[@]}" -X POST "$API/database/migrations" -H 'content-type: application/json' --data "$body")
    if [ "$code" != "200" ] && [ "$code" != "201" ]; then echo "Migration $name failed (HTTP $code)" >&2; exit 1; fi
    echo "Applied: $name"
  done
}

case "$WHAT" in
  functions) deploy_fn rapid-api true; deploy_fn clever-handler false; deploy_fn accounts false ;;
  db) apply_migrations ;;
  all) deploy_fn rapid-api true; deploy_fn clever-handler false; deploy_fn accounts false; apply_migrations ;;
  *) echo "Use: deploy.sh [all|functions|db]" >&2; exit 2 ;;
esac
