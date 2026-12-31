#!/usr/bin/env bash
# Hands over to the hook of the same name in the planning pack, if there is one. Usage: pack-hook.sh {name} {arguments of the hook}
set -euo pipefail

name=$1
shift
hook=$(git rev-parse --show-toplevel)/ravintio-north-star/hooks/$name
if [ -x "$hook" ]; then exec "$hook" "$@"; fi
