#!/usr/bin/env bash
# Starts the stand-in stack, and copies the certificates of its authority to REHEARSAL_DIR.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
"$here/stub.sh" up --detach --wait --wait-timeout 240
for name in root intermediate; do
  "$here/stub.sh" exec -T proxy cat "/data/caddy/pki/authorities/local/$name.crt" > "$REHEARSAL_DIR/$name.crt"
done
