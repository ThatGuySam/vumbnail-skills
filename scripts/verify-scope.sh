#!/usr/bin/env bash
# Read-only. Pick the checks that match the change.
#   ci      compares against $BASE; docs runs the light checks, full runs verify.sh
#   local   compares the index and runs the same checks as CI
#   staged  compares the index; docs runs the light checks, full runs starter verify
# A failing selector stops here. Any answer other than "docs" gets the full checks.

set -euo pipefail

mode=${1:-}
case "$mode" in
  ci)
    scope=$(bun scripts/ci-scope.mjs --base "${BASE:-}")
    full_checks=(bash scripts/verify.sh)
    ;;
  local)
    scope=$(bun scripts/ci-scope.mjs --staged)
    full_checks=(bash scripts/verify.sh)
    ;;
  staged)
    scope=$(bun scripts/ci-scope.mjs --staged)
    full_checks=(bun scripts/project-starter.ts verify)
    ;;
  *)
    echo "usage: bash scripts/verify-scope.sh <ci|local|staged>" >&2
    exit 2
    ;;
esac

if [ "$scope" = "docs" ]; then
  echo "verify-scope: docs only; running document, manifest and security checks"
  bun scripts/project-starter.ts verify --docs
else
  echo "verify-scope: running full checks"
  "${full_checks[@]}"
fi
