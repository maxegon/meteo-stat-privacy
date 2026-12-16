#!/bin/bash
# Build iOS locale. EXPO_PUBLIC_APP_SECRET_TOKEN va nel bundle: senza, il
# backend risponde 401 (incidente OTA del 06/10).
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; . ./.env.local; set +a
[ -n "${EXPO_PUBLIC_APP_SECRET_TOKEN:-}" ] || { echo "Token mancante in .env.local"; exit 1; }
export SENTRY_DISABLE_AUTO_UPLOAD=true
eas build --platform ios --profile production --local --output build-v1.3.0.ipa
