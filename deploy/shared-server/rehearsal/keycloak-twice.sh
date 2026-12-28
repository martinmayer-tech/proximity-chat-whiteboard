#!/usr/bin/env bash
# Proves that setup-keycloak.sh changes the realm once, and never again (REQ-002 AC-1).
# KCADM names a local kcadm.sh, as in setup-keycloak.sh.
set -euo pipefail
umask 077
here=$(cd "$(dirname "$0")" && pwd)
dir=${REHEARSAL_DIR:?set REHEARSAL_DIR to the folder of prepare.sh}

# Every part of the realm that the script could touch. The secrets of the clients are in there, so no step prints it.
read -r -d '' snapshot <<'STEPS' || true
set -euo pipefail
config=$(mktemp)
trap 'rm -f "$config"' EXIT
export KC_CLI_PASSWORD=$KC_BOOTSTRAP_ADMIN_PASSWORD
"$1" config credentials --server "$2" --realm master --user admin --config "$config" >/dev/null 2>&1
get() { "$1" get "$2" -r eventstorming --config "$config"; }
get "$1" realms/eventstorming
for part in clients roles client-scopes users; do get "$1" "$part"; done
for id in $("$1" get clients -r eventstorming -q clientId=event-storming-backend --fields id --format csv --noquotes --config "$config"); do
  get "$1" "clients/$id/client-secret"
  get "$1" "clients/$id/service-account-user"
done
STEPS

# Writes the realm to a file, one sorted line for each value. Keycloak keeps no fixed order in its lists, so a list
# starts on a line of its own. Otherwise its first value would stay with the name of the list.
look() {
  if [ -n "${KCADM:-}" ]; then
    bash -c "$snapshot" snapshot "$KCADM" "${KEYCLOAK_URL:-http://localhost:8080}"
  else
    "$here/stub.sh" exec -T identity bash -c "$snapshot" snapshot /opt/keycloak/bin/kcadm.sh http://localhost:8080
  fi | tr -d ' ]' | tr ',[' '\n\n' | sort > "$dir/realm-$1"
}
# Names the settings that differ, and never their values.
same() {
  cmp -s "$dir/realm-$1" "$dir/realm-$2" && return 0
  diff "$dir/realm-$1" "$dir/realm-$2" | sed -n 's/^\([<>]\) *\("[^"]*"\).*/\1 \2/p' >&2
  return 1
}
setup() {
  "$here/../setup-keycloak.sh" --realm eventstorming --page canvas-web --backend event-storming-backend --secret-file "$dir/backend-secret"
}

look before
# The same realm must give the same picture, or the last check would prove nothing.
look again
same before again || { echo "two looks at an unchanged realm differ" >&2; exit 1; }
setup
look once
! same before once 2> /dev/null || { echo "the first run changed nothing" >&2; exit 1; }
secret=$(sha256sum "$dir/backend-secret")
setup
look twice
same once twice || { echo "the second run changed the realm" >&2; exit 1; }
[ "$secret" = "$(sha256sum "$dir/backend-secret")" ] || { echo "the second run changed the secret file" >&2; exit 1; }
rm -f "$dir"/realm-*
echo "The first run changed the realm, and the second one did not."
