#!/usr/bin/env bash
set -euo pipefail

# Backup Supabase source databases and Railway target databases.
# Credentials are provided through environment variables only.
#
# Required:
#   SUPABASE_PLATFORM_DB_URL
#   SUPABASE_OPERATIONS_DB_URL
#   RAILWAY_PLATFORM_DB_URL
#   RAILWAY_OPERATIONS_DB_URL
#
# Optional:
#   BACKUP_DIR (default: ./backups/supabase-to-railway)
#   RETENTION_DAYS (default: 14)

BACKUP_DIR="${BACKUP_DIR:-./backups/supabase-to-railway}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
DEST="${BACKUP_DIR}/${STAMP}"

: "${SUPABASE_PLATFORM_DB_URL:?missing SUPABASE_PLATFORM_DB_URL}"
: "${SUPABASE_OPERATIONS_DB_URL:?missing SUPABASE_OPERATIONS_DB_URL}"
: "${RAILWAY_PLATFORM_DB_URL:?missing RAILWAY_PLATFORM_DB_URL}"
: "${RAILWAY_OPERATIONS_DB_URL:?missing RAILWAY_OPERATIONS_DB_URL}"

mkdir -p "${DEST}"

dump() {
  local name="$1"
  local url="$2"
  echo "Backing up ${name}..."
  pg_dump --format=custom --no-owner --no-acl --file="${DEST}/${name}.dump" "${url}"
  pg_restore --list "${DEST}/${name}.dump" >/dev/null
}

dump "supabase-open-platform" "${SUPABASE_PLATFORM_DB_URL}"
dump "supabase-open-operations" "${SUPABASE_OPERATIONS_DB_URL}"
dump "railway-open-platform" "${RAILWAY_PLATFORM_DB_URL}"
dump "railway-open-operations" "${RAILWAY_OPERATIONS_DB_URL}"

find "${BACKUP_DIR}" -mindepth 1 -maxdepth 1 -type d -mtime "+${RETENTION_DAYS}" -print -exec rm -rf {} + || true

echo "Backup complete: ${DEST}"
