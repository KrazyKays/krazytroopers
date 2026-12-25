#!/usr/bin/env bash
# Sessions cloud : le conteneur est neuf, il faut installer les dépendances.
# Sans effet tant que le projet n'a pas de package.json, ou en local.
set -euo pipefail
[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
cd "${CLAUDE_PROJECT_DIR:-.}"
[ -f package-lock.json ] || exit 0
[ -d node_modules ] && exit 0
npm ci --no-audit --no-fund >&2
