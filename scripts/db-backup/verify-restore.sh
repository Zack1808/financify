set -euo pipefail

dump_dir="$(cd "${1:?Usage: verify-restore.sh <dump-dir>}" && pwd)"
scripts_dir="$(cd "$(dirname "$0")" && pwd)"
supabase="$(cd "$scripts_dir/../.." && pwd)/node_modules/.bin/supabase"
workdir="$(mktemp -d)"
port=55432

db_url="postgresql://postgres:postgres@127.0.0.1:${port}/postgres"

cleanup() {
  "$supabase" stop --no-backup --workdir "$workdir" >/dev/null 2>&1 || true
  rm -rf "$workdir"
}
trap cleanup EXIT

mkdir -p "$workdir/supabase"
cat > "$workdir/supabase/config.jsonc" <<JSON
{
  "project_id": "financify-restore-check",
  "db": { "port": ${port}, "major_version": 17, "seed": { "enabled": false } }
}
JSON
"$supabase" db start --workdir "$workdir"

PGOPTIONS='--client-min-messages=warning' psql "$db_url" --no-psqlrc --quiet \
  --single-transaction --variable ON_ERROR_STOP=1 --output /dev/null \
  --file "$dump_dir/roles.sql" \
  --file "$dump_dir/schema.sql" \
  --command 'SET session_replication_role = replica' \
  --file "$dump_dir/data.sql"

psql "$db_url" --no-psqlrc --tuples-only --no-align --field-separator ' ' \
  --file "$scripts_dir/row-counts.sql" > "$workdir/restored-counts.txt"

if ! diff --unified "$dump_dir/row-counts.txt" "$workdir/restored-counts.txt"; then
  echo "::error::The restored database does not match the live row counts (diff above)." >&2
  exit 1
fi

echo "Restore check passed: $(wc -l < "$dump_dir/row-counts.txt") tables, same row counts as the live database."
