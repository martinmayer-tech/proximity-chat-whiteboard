#!/usr/bin/env bash
# Puts the official LiveKit server for linux_amd64 in a folder, for the livekit-check suite.
# Usage: fetch-livekit.sh {folder}
set -euo pipefail

version=1.14.1
sha256=29343c0fec9fd0ef87e68fd339eb7aae4b8c9c22217db7b5695bb0290f91eb54

folder=${1:?usage: fetch-livekit.sh folder}
mkdir -p "$folder"
archive=$(mktemp)
trap 'rm -f "$archive"' EXIT

curl --fail --silent --show-error --location --retry 3 --max-time 180 --output "$archive" \
  "https://github.com/livekit/livekit/releases/download/v${version}/livekit_${version}_linux_amd64.tar.gz"
# Nothing leaves the archive before its hash matches.
echo "${sha256}  ${archive}" | sha256sum --check --quiet
tar -xzf "$archive" -C "$folder" livekit-server
echo "$folder/livekit-server"
