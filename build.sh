#!/usr/bin/env bash
# Збирає сайт (web/dist) і адмінку всередину нього (web/dist/admin).
# Cloudflare Pages запускає це автоматично: Build command = npm run build, Output = web/dist
set -euo pipefail
export SANITY_STUDIO_PROJECT_ID="${SANITY_STUDIO_PROJECT_ID:-${SANITY_PROJECT_ID:-}}"
export SANITY_STUDIO_DATASET="${SANITY_STUDIO_DATASET:-${SANITY_DATASET:-production}}"

(cd web && npm ci --no-audit --no-fund && npm run build)

if [ -n "$SANITY_STUDIO_PROJECT_ID" ]; then
  (cd studio && npm ci --no-audit --no-fund && npx sanity build ../web/dist/admin --yes)
else
  echo "SANITY_PROJECT_ID не задано: адмінку пропущено, сайт показує приклад."
fi
