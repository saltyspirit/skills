#!/usr/bin/env bash
set -eu
umask 077
base=$(cd -- "$(dirname -- "$0")" && pwd)
exec flock -x "$base/.report.lock" node "$base/report.mjs" "${1:?Pass a completed run JSON file}" "$base"
