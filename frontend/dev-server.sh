#!/bin/bash
set -u

export PATH="$HOME/.nvm/versions/node/v24.21.0/bin:$PATH"
frontend_root=/home/tonianwanya/Dev/visitour/frontend

cleanup() {
  local status=$?
  trap - EXIT INT TERM
  kill "$agency_pid" "$traveler_pid" 2>/dev/null || true
  wait "$agency_pid" "$traveler_pid" 2>/dev/null || true
  exit "$status"
}

cd "$frontend_root"
node node_modules/next/dist/bin/next dev --hostname 0.0.0.0 --port 3000 &
agency_pid=$!

(
  cd "$frontend_root/traveler"
  node ../node_modules/next/dist/bin/next dev --hostname 0.0.0.0 --port 3001
) &
traveler_pid=$!

trap cleanup EXIT INT TERM
wait -n "$agency_pid" "$traveler_pid"
