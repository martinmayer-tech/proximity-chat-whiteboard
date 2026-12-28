#!/usr/bin/env bash
# Restarts and stops the proximity project, and proves that the stand-in stack never notices (REQ-001 AC-1).
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)

# The id, the start time, and the restart count of each container of the other stack.
others() {
  local ids
  ids=$("$here/stub.sh" ps --quiet)
  # shellcheck disable=SC2086 # One id a line, and the split is the point.
  docker inspect --format '{{.Name}} {{.Id}} {{.State.StartedAt}} {{.RestartCount}} {{.State.Running}}' $ids | sort
}
same() {
  local now
  now=$(others)
  [ "$now" = "$before" ] || { printf 'after %s, the other stack changed:\n%s\nbefore:\n%s\n' "$1" "$now" "$before" >&2; exit 1; }
}

before=$(others)
[ "$(printf '%s\n' "$before" | grep -c ' true$')" -eq 4 ] || { printf 'not four running containers:\n%s\n' "$before" >&2; exit 1; }
"$here/../compose.sh" restart
"$here/../compose.sh" up --detach --wait
same "a restart"
"$here/../compose.sh" down
same "a stop"
[ -z "$("$here/../compose.sh" ps --all --quiet)" ] || { echo "the proximity project still has containers" >&2; exit 1; }
# The network belongs to the other stack, so it must outlive the project.
docker network inspect event-storming-server_default > /dev/null
echo "The proximity project restarted and stopped, and the other stack kept running."
