#!/usr/bin/env bash
# Sets up one app in the shared Keycloak, so its tokens pass the proximity service (ADR-0104).
#   setup-keycloak.sh --realm eventstorming --page canvas-web --backend event-storming-backend --secret-file ./backend-secret
# It adds the proximity-chat audience to the page's client, and makes a client for the app's backend.
#
#   --realm         the realm of the app
#   --page          the client id that the page signs in with. It must exist.
#   --backend       the client id for the app's backend
#   --secret-file   a new file for the secret of a new backend client. An existing file stays as it is.
#   --project       the Compose project of the shared Keycloak (default event-storming-server)
#   --service       its service in that project (default identity)
#   --check         prints what is missing, and changes nothing
#
# KCADM names a local kcadm.sh to use instead of the container. KEYCLOAK_URL is the address that kcadm calls.
# The sign-in takes KC_BOOTSTRAP_ADMIN_USERNAME and KC_BOOTSTRAP_ADMIN_PASSWORD from the environment of kcadm.
#
# Exit codes: 0 all is there, 2 an error or a conflict, 3 --check found something missing.
# It is safe to repeat: it adds only what is missing, and never changes what exists.
set -euo pipefail
umask 077
export LC_ALL=C

fail() {
  printf '%s\n' "$1" >&2
  exit 2
}

realm='' page='' backend='' secret_file='' check=false
project=event-storming-server
service=identity
while [ $# -gt 0 ]; do
  case $1 in
    --check)
      check=true
      shift
      continue
      ;;
    --realm | --page | --backend | --secret-file | --project | --service) ;;
    *) fail "Unknown argument: $1. The head of this script lists them." ;;
  esac
  [ $# -ge 2 ] || fail "$1 needs a value."
  case $1 in
    --realm) realm=$2 ;;
    --page) page=$2 ;;
    --backend) backend=$2 ;;
    --secret-file) secret_file=$2 ;;
    --project) project=$2 ;;
    --service) service=$2 ;;
  esac
  shift 2
done

# The names go into paths and JSON, so only plain characters pass.
plain() {
  [[ $2 =~ ^[A-Za-z0-9][A-Za-z0-9._-]*$ ]] || fail "$1 needs a name of letters, digits, dots, dashes, and underscores."
}
plain --realm "$realm"
plain --page "$page"
plain --backend "$backend"
plain --project "$project"
plain --service "$service"
[ "$page" != "$backend" ] || fail "The page and the backend need two clients, because the client id decides the role."

# This part runs beside kcadm. The Keycloak image has no jq, grep, or sed, so it uses bash alone.
# Its exit codes: 0 all is there, 2 failed, 3 a mapper is missing, 4 the backend is missing, 5 failed before any change.
IFS= read -r -d '' steps <<'STEPS' || true
set -euo pipefail
umask 077
mode=$1 realm=$2 page=$3 backend=$4 tool=$5 server=$6
secret=''
failed=2
if [ "$mode" = apply ]; then
  failed=5
  # The secret comes through the input, so no process list shows it.
  IFS= read -r secret || true
fi
session=$(mktemp -d)
trap 'rm -rf "$session"' EXIT

fail() {
  printf '%s\n' "$1" >&2
  exit "$failed"
}
# Puts the output of kcadm in $answer. On a failure, $problem holds the reason.
ask() {
  local line
  answer='' problem=''
  if answer=$("$tool" "$@" --config "$session/config" 2>"$session/errors"); then return 0; fi
  while IFS= read -r line; do
    case $line in 'Picked up '*) ;; *) problem+="$line"$'\n' ;; esac
  done <"$session/errors"
  [ -z "$secret" ] || problem=${problem//"$secret"/(hidden)}
  problem="Keycloak refused \"$1 $2\": ${problem:-no reason given}"
  problem=${problem%$'\n'}
  return 1
}
must() { ask "$@" || fail "$problem"; }

[ -n "${KC_BOOTSTRAP_ADMIN_PASSWORD:-}" ] || fail "KC_BOOTSTRAP_ADMIN_PASSWORD is empty where kcadm runs, so no sign-in is possible."
export KC_CLI_PASSWORD=$KC_BOOTSTRAP_ADMIN_PASSWORD
must config credentials --server "$server" --realm master --user "${KC_BOOTSTRAP_ADMIN_USERNAME:-admin}"

conflicts=0
conflict() {
  printf 'Conflict: %s\n' "$1"
  conflicts=$((conflicts + 1))
}

find_client() {
  must get clients -r "$realm" -q "clientId=$1" --fields id --format csv --noquotes
}

# Sets $found when the client $2 with the id $1 has the mapper.
mapper_name='proximity-chat audience'
look_for_mapper() {
  local list id kind name text
  found=false
  must get "clients/$1/protocol-mappers/models" -r "$realm" --fields id,protocolMapper,name --format csv --noquotes
  list=$answer
  while IFS=, read -r id kind name; do
    [ "$kind" = oidc-audience-mapper ] || [ "$name" = "$mapper_name" ] || continue
    must get "clients/$1/protocol-mappers/models/$id" -r "$realm"
    text=${answer//[[:space:]]/}
    if [ "$kind" != oidc-audience-mapper ] || [[ $text != *'"included.custom.audience":"proximity-chat"'* ]]; then
      [ "$name" != "$mapper_name" ] || conflict "the mapper \"$name\" of $2 does something else than add the audience proximity-chat."
      continue
    fi
    found=true
    # An id token with the audience would pass the service as an access token.
    if [[ $text != *'"access.token.claim":"true"'* || $text == *'"id.token.claim":"true"'* ]]; then
      conflict "the mapper \"$name\" of $2 must add the audience to access tokens, and not to id tokens."
    fi
  done <<<"$list"
}

look_at_backend() {
  local text wanted name user
  must get "clients/$1" -r "$realm" --fields 'enabled,publicClient,bearerOnly,clientAuthenticatorType,standardFlowEnabled,implicitFlowEnabled,directAccessGrantsEnabled,serviceAccountsEnabled,attributes(*)'
  text=${answer//[[:space:]]/}
  for wanted in enabled:true publicClient:false bearerOnly:false 'clientAuthenticatorType:"client-secret"' standardFlowEnabled:false \
    implicitFlowEnabled:false directAccessGrantsEnabled:false serviceAccountsEnabled:true; do
    [[ $text == *"\"${wanted%%:*}\":${wanted#*:}"* ]] || conflict "the client $backend needs ${wanted%%:*} set to ${wanted#*:}."
  done
  for name in oauth2.device.authorization.grant.enabled oidc.ciba.grant.enabled; do
    [[ $text != *"\"$name\":\"true\""* ]] || conflict "the client $backend must not have $name."
  done
  [[ $text == *'"serviceAccountsEnabled":true'* ]] || return 0
  # Every call hands this token to the proximity service, so it must open nothing else.
  must get "clients/$1/service-account-user" -r "$realm" --fields id --format csv --noquotes
  user=$answer
  must get "users/$user/role-mappings/realm" -r "$realm" --fields name --format csv --noquotes
  # Keycloak writes the realm in lower case in the name of this role.
  shopt -s nocasematch
  while IFS= read -r name; do
    [ -z "$name" ] || [[ $name == "default-roles-$realm" ]] || conflict "the service account of $backend has the extra role $name."
  done <<<"$answer"
  shopt -u nocasematch
  must get "users/$user/role-mappings" -r "$realm"
  [[ $answer != *'"clientMappings"'* ]] || conflict "the service account of $backend has a role of another client."
}

find_client "$page"
page_id=$answer
[ -n "$page_id" ] || fail "The realm $realm has no client $page. Check --realm and --page."
look_for_mapper "$page_id" "$page"
page_mapper=$found
find_client "$backend"
backend_id=$answer
backend_mapper=true
if [ -n "$backend_id" ]; then
  look_at_backend "$backend_id"
  look_for_mapper "$backend_id" "$backend"
  backend_mapper=$found
fi
[ "$conflicts" -eq 0 ] || fail "Nothing was changed. Settle each conflict in the Keycloak console, then run this again."

if [ "$mode" = check ]; then
  [ "$page_mapper" = true ] || echo "Missing: the audience mapper of $page"
  [ "$backend_mapper" = true ] || echo "Missing: the audience mapper of $backend"
  [ -n "$backend_id" ] || { echo "Missing: the client $backend"; exit 4; }
  [ "$page_mapper$backend_mapper" = truetrue ] || exit 3
  exit 0
fi

mapper='{"name":"'$mapper_name'","protocol":"openid-connect","protocolMapper":"oidc-audience-mapper","config":{"included.custom.audience":"proximity-chat","access.token.claim":"true","id.token.claim":"false","introspection.token.claim":"true"}}'
add_mapper() {
  must create "clients/$1/protocol-mappers/models" -r "$realm" -f - < <(printf '%s' "$mapper")
  echo "Added: the audience mapper of $2"
}

if [ -z "$backend_id" ]; then
  [ -n "$secret" ] || fail "The client $backend went missing during the run. Run this again."
  # One call makes the client with its mapper, so a failure leaves no half of it.
  if ! ask create clients -r "$realm" -i -f - < <(printf '{"clientId":"%s","enabled":true,"protocol":"openid-connect","publicClient":false,"clientAuthenticatorType":"client-secret","secret":"%s","standardFlowEnabled":false,"implicitFlowEnabled":false,"directAccessGrantsEnabled":false,"serviceAccountsEnabled":true,"fullScopeAllowed":false,"protocolMappers":[%s]}' "$backend" "$secret" "$mapper"); then
    reason=$problem
    # A lost answer can hide a client that Keycloak did make, and then its secret must stay.
    failed=2
    find_client "$backend"
    [ -n "$answer" ] || failed=5
    fail "$reason"
  fi
  echo "Added: the client $backend"
elif [ -n "$secret" ]; then
  fail "Someone else made the client $backend during the run. Run this again."
fi
failed=2
[ "$backend_mapper" = true ] || add_mapper "$backend_id" "$backend"
[ "$page_mapper" = true ] || add_mapper "$page_id" "$page"
STEPS

server=${KEYCLOAK_URL:-http://localhost:8080}
beside_kcadm() {
  if [ -n "${KCADM:-}" ]; then
    bash -c "$steps" setup-keycloak "$1" "$realm" "$page" "$backend" "$KCADM" "$server"
  else
    docker compose -p "$project" exec -T "$service" \
      bash -c "$steps" setup-keycloak "$1" "$realm" "$page" "$backend" /opt/keycloak/bin/kcadm.sh "$server"
  fi
}

status=0
beside_kcadm check </dev/null || status=$?
case $status in
  0)
    echo "Nothing to change. The realm $realm has all parts for $page and $backend."
    exit 0
    ;;
  3 | 4) ;;
  *) exit 2 ;;
esac
[ "$check" = false ] || exit 3

secret=''
if [ "$status" -eq 4 ]; then
  [ -n "$secret_file" ] || fail "The new client needs --secret-file with the name of a new file. Nothing was changed."
  secret=$(od -An -N32 -tx1 /dev/urandom)
  secret=${secret//[[:space:]]/}
  [ "${#secret}" -eq 64 ] || fail "No random secret was made. Nothing was changed."
  # The file comes first, so a secret in use is never lost. With noclobber the shell opens only a new file.
  (set -o noclobber && printf '%s\n' "$secret" >"$secret_file") 2>/dev/null ||
    fail "Can't write $secret_file: it exists, or its folder can't be written. Nothing was changed."
fi

status=0
beside_kcadm apply < <(printf '%s\n' "$secret") || status=$?
if [ "$status" -ne 0 ]; then
  if [ -n "$secret" ] && [ "$status" -eq 5 ]; then
    rm -f -- "$secret_file"
  elif [ -n "$secret" ]; then
    echo "The client $backend may use the secret in $secret_file. Keep the file, unless --check lists the client as missing." >&2
  fi
  exit 2
fi
[ -z "$secret" ] || echo "The secret of $backend is in $secret_file. Give it to the app's backend."
