set -euo pipefail

: "${BACKUP_AGE_RECIPIENT:?BACKUP_AGE_RECIPIENT is not set. Add the age public key as a repository secret (docs/github-secrets.md).}"
dump_dir="${1:?Usage: encrypt.sh <dump-dir> <output-file>}"
output="${2:?Usage: encrypt.sh <dump-dir> <output-file>}"

tar --create --gzip --directory "$dump_dir" . | age --recipient "$BACKUP_AGE_RECIPIENT" --output "$output"
rm -rf "$dump_dir"

echo "Encrypted backup: $output ($(du -h "$output" | cut -f1))"
