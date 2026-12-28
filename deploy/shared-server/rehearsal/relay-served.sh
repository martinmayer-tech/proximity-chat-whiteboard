#!/usr/bin/env bash
# Proves from the log of coturn that a browser got a relay address over TLS (REQ-001 AC-3).
# LiveKit names each browser `PA_` and an id. The other clients of the rehearsal use other names.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
served=$("$here/stub.sh" logs --no-color coturn | grep -cE 'allocation new, .*username=<[0-9]+:PA_.*method=TLS' || true)
[ "$served" -ge 2 ] || { echo "coturn logged $served relay addresses over TLS, not two or more" >&2; exit 1; }
echo "coturn gave $served relay addresses over TLS."
