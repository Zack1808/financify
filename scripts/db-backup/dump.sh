set -euo pipefail

: "${SUPABASE_DB_URL:?SUPABASE_DB_URL is not set. Add it as a repository secret (docs/github-secrets.md).}"
out_dir="${1:?Usage: dump.sh <out-dir>}"
mkdir -p "$out_dir"

npx supabase db dump --remote="$SUPABASE_DB_URL" --role-only --file "$out_dir/roles.sql"
npx supabase db dump --remote="$SUPABASE_DB_URL" --file "$out_dir/schema.sql"

npx supabase db dump --remote="$SUPABASE_DB_URL" --data-only --use-copy --schema public,auth --file "$out_dir/data.sql"

psql "$SUPABASE_DB_URL" --no-psqlrc --tuples-only --no-align --field-separator ' ' \
  --file "$(dirname "$0")/row-counts.sql" > "$out_dir/row-counts.txt"

echo "Dumped $(wc -l < "$out_dir/row-counts.txt") tables:"
cat "$out_dir/row-counts.txt"
