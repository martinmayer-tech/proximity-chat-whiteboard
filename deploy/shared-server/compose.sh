#!/bin/sh
# Runs Docker Compose for the proximity service, from any folder (ADR-0104), such as:
#   deploy/shared-server/compose.sh up -d --build --wait
#   deploy/shared-server/compose.sh logs -f proximity-server
# ENV_FILE names another settings file. SHARED_ENV_FILE names the settings of the other stack.
# A variable of the shell wins over both files, and ours wins over the other stack's.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
fail() { echo "$1" >&2; exit 1; }

own=${ENV_FILE:-$here/.env}
[ -f "$own" ] || fail "No settings found. Copy .env.example to .env in $here first."
# Read as text and not as a script, so nothing in the file can run.
shared=${SHARED_ENV_FILE-$(sed -n 's/^SHARED_ENV_FILE=//p' "$own" | tail -n 1)}
if [ -n "$shared" ]; then
  [ -f "$shared" ] || fail "SHARED_ENV_FILE names no file that this user can see."
  set -- --env-file "$shared" --env-file "$own" -f "$here/compose.yml" "$@"
else
  set -- --env-file "$own" -f "$here/compose.yml" "$@"
fi
exec docker compose -p proximity "$@"
