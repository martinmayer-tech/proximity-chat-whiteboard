#!/usr/bin/env bash
# Runs Docker Compose for the stand-in stack, with the settings in REHEARSAL_DIR.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
exec docker compose --env-file "${REHEARSAL_DIR:?set REHEARSAL_DIR to the folder of prepare.sh}/other.env" -f "$here/compose.yml" "$@"
