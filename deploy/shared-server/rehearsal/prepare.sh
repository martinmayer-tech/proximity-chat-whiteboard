#!/usr/bin/env bash
# Makes the settings, the list of apps, and the page of one rehearsal (ADR-0104).
# Usage: prepare.sh {empty folder}
set -euo pipefail
umask 077
dir=${1:?usage: prepare.sh folder}
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../../.." && pwd)
mkdir -p "$dir"
dir=$(cd "$dir" && pwd)

domain=rehearsal.test
# The address that this machine shows to others. It stands in for the public one.
public=${PUBLIC_IP:-$(ip -4 route get 1.1.1.1 | sed -n 's/.* src \([0-9.]*\).*/\1/p')}

random() {
  local value
  value=$(openssl rand -hex 32)
  if [ -n "${GITHUB_ACTIONS:-}" ]; then echo "::add-mask::$value" >&2; fi
  printf '%s' "$value"
}

# The names match the settings file of the Event Storming server.
cat > "$dir/other.env" <<SETTINGS
DOMAIN=$domain
OIDC_ISSUER=https://auth.$domain/realms/eventstorming
TURN_REALM=turn.$domain
TURN_EXTERNAL_IP=$public
TURN_SECRET=$(random)
KEYCLOAK_ADMIN_PASSWORD=$(random)
PEOPLE_PASSWORD=$(random)
PAGE_DIR=$dir/page
SETTINGS

# The operator copies the example and fills it in, so the rehearsal does the same.
fill() { # name, value
  grep -q "^$1=" "$dir/own.env" || { echo ".env.example no longer has the line $1=" >&2; exit 1; }
  sed -i "s|^$1=.*|$1=$2|" "$dir/own.env"
}
cp "$here/../.env.example" "$dir/own.env"
fill SHARED_ENV_FILE "$dir/other.env"
fill PUBLIC_IP "$public"
fill TURN_HOST "turn.$domain"
fill OIDC_JWKS_URL http://identity:8080/realms/eventstorming/protocol/openid-connect/certs
fill LIVEKIT_API_SECRET "$(random)"
fill APPS_FILE "$dir/apps.json"
sed "s|https://example.com|https://$domain|" "$here/../apps.example.json" > "$dir/apps.json"
grep -q "https://$domain" "$dir/apps.json"

# The sample page of the SDK stands in for the page of the other app.
(cd "$root/src/proximity-client" && VITE_DEBUG=1 pnpm exec vite build --outDir "$dir/page" --emptyOutDir --logLevel error)
# The containers read these two as users of their own.
chmod -R a+rX "$dir/page"
chmod a+r "$dir/apps.json"
chmod a+x "$dir"
