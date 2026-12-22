#!/bin/bash
# Build Android locale (AAB). EXPO_PUBLIC_APP_SECRET_TOKEN va nel bundle: senza, il
# backend risponde 401 (incidente OTA del 06/10).
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; . ./.env.local; set +a
[ -n "${EXPO_PUBLIC_APP_SECRET_TOKEN:-}" ] || { echo "Token mancante in .env.local"; exit 1; }
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export SENTRY_DISABLE_AUTO_UPLOAD=true
# Senza, Gradle finisce il Metaspace durante R8/merge e resta appeso (17/12).
export GRADLE_OPTS='-Dorg.gradle.jvmargs="-Xmx4g -XX:MaxMetaspaceSize=1g"'
eas build --platform android --profile production --local --output build-v1.3.0.aab
