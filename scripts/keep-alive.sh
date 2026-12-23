set -euo pipefail

: "${SUPABASE_URL:?SUPABASE_URL is not set. Add it as a repository secret (docs/github-secrets.md).}"
: "${SUPABASE_PUBLISHABLE_KEY:?SUPABASE_PUBLISHABLE_KEY is not set. Add it as a repository secret (docs/github-secrets.md).}"

response=$(
  curl --silent --show-error --fail-with-body \
    --retry 3 --retry-delay 10 --retry-all-errors --max-time 30 \
    --request POST "${SUPABASE_URL%/}/rest/v1/rpc/keep_alive" \
    --header "apikey: ${SUPABASE_PUBLISHABLE_KEY}" \
    --header "Content-Type: application/json" \
    --data '{}'
) || {
  echo "::error::keep_alive() failed. Response ${response:-none}" >&2
  exit 1
}

echo "Supabase answered keep_alive() at ${response//\"/}"