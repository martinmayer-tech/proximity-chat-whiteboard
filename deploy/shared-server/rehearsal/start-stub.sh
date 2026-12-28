#!/usr/bin/env bash
# Starts the stand-in stack, and copies the certificates of its authority to REHEARSAL_DIR.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
# One CI runner said that port 443 was in use, and did not say by what. So a failure names the program, and a start has three tries.
for try in 1 2 3; do
  if "$here/stub.sh" up --detach --wait --wait-timeout 240; then break; fi
  echo "Try $try did not start the stack. These programs hold its ports:" >&2
  sudo -n ss -Htulnp | grep -E ':(443|3478|5349) ' >&2 || echo "none" >&2
  [ "$try" -lt 3 ] || exit 1
  sleep 10
done
for name in root intermediate; do
  "$here/stub.sh" exec -T proxy cat "/data/caddy/pki/authorities/local/$name.crt" > "$REHEARSAL_DIR/$name.crt"
done
