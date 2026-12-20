#!/usr/bin/env bash
# Makes a one-day test CA and a relay certificate for 127.0.0.1, then trusts the CA in the
# NSS store that Chromium on Linux reads (ADR-0079). Usage: test-relay-certs.sh DIR
# DIR receives cert.pem and key.pem for coturn. The CA key is deleted after signing.
set -euo pipefail

dir="${1:?usage: test-relay-certs.sh DIR}"
mkdir -p "$dir"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj "/CN=Whiteboard test CA" \
  -addext "basicConstraints=critical,CA:TRUE" -addext "keyUsage=critical,keyCertSign,cRLSign" \
  -keyout "$work/ca-key.pem" -out "$dir/ca.pem"
openssl req -newkey rsa:2048 -nodes -subj "/CN=127.0.0.1" -keyout "$dir/key.pem" -out "$work/relay.csr"
printf '%s\n' "basicConstraints=CA:FALSE" "keyUsage=critical,digitalSignature,keyEncipherment" \
  "extendedKeyUsage=serverAuth" "subjectAltName=IP:127.0.0.1" > "$work/relay.ext"
openssl x509 -req -in "$work/relay.csr" -CA "$dir/ca.pem" -CAkey "$work/ca-key.pem" -CAcreateserial \
  -days 1 -extfile "$work/relay.ext" -out "$dir/cert.pem"
# The CA key goes at once, so no later step can sign with it.
rm -f "$work/ca-key.pem"
chmod 644 "$dir/key.pem"

mkdir -p "$HOME/.pki/nssdb"
if [ ! -f "$HOME/.pki/nssdb/cert9.db" ]; then
  certutil -d "sql:$HOME/.pki/nssdb" -N --empty-password
fi
certutil -d "sql:$HOME/.pki/nssdb" -A -t "C,," -n "Whiteboard test CA" -i "$dir/ca.pem"
