#!/usr/bin/env bash
# Makes Voca.xcodeproj for the iOS app, and builds it for the Simulator when Xcode is installed.
#   ./build.sh        the live app (v.trile.site) and the Supabase project in ../.env
#   ./build.sh dev    the local app (npm run dev:phone) at this Mac's address on the network,
#                     which the Simulator and an iPhone on the same Wi-Fi both reach.
# VOCA_APP_URL / VOCA_SUPABASE_URL override either; VOCA_VERSION sets the version and
# VOCA_TEAM_ID the Apple developer team that signs it for a device.
# Then open Voca.xcodeproj in Xcode to run it on a device or archive it for TestFlight.
set -euo pipefail
cd "$(dirname "$0")"

if [ "${1:-prod}" = dev ]; then
  # Over HTTPS, for the microphone: dev:phone's certificate is self-signed, and debug builds
  # trust it on a local address.
  IP="$(ipconfig getifaddr en0 || ipconfig getifaddr en1 || echo localhost)"
  APP_URL="${VOCA_APP_URL:-https://$IP:5173/}"
else
  APP_URL="${VOCA_APP_URL:-https://v.trile.site/}"
fi
# Sign-in must go to the same Supabase project the pages talk to.
SUPABASE_URL="${VOCA_SUPABASE_URL:-$(grep -E '^VITE_SUPABASE_URL=' ../.env 2>/dev/null | cut -d= -f2- || true)}"
if [ -z "$SUPABASE_URL" ]; then
  echo "No Supabase URL: set VOCA_SUPABASE_URL or VITE_SUPABASE_URL in ../.env" >&2
  exit 1
fi
VERSION="${VOCA_VERSION:-$(date +%Y.%-m.%-d)}"
BUILD="$(date +%Y%m%d%H%M)"

# xcconfig reads `//` as the start of a comment, so a URL's is written `/$()/`.
escape() { printf '%s' "$1" | sed 's|//|/$()/|g'; }
cat > Generated.xcconfig <<CONFIG
// Written by build.sh: don't edit.
VOCA_APP_URL = $(escape "$APP_URL")
VOCA_SUPABASE_URL = $(escape "$SUPABASE_URL")
MARKETING_VERSION = $VERSION
CURRENT_PROJECT_VERSION = $BUILD
DEVELOPMENT_TEAM = ${VOCA_TEAM_ID:-}
CONFIG

# One logo for web, Mac and iPhone: the app icon is drawn from the web app's.
ICON=Voca/Assets.xcassets/AppIcon.appiconset/AppIcon.png
if [ ../public/icon.svg -nt "$ICON" ]; then
  swift icon/make-icon.swift
fi

command -v xcodegen >/dev/null || { echo "Needs XcodeGen: brew install xcodegen" >&2; exit 1; }
xcodegen generate --quiet

if ! xcrun --sdk iphonesimulator --show-sdk-path >/dev/null 2>&1; then
  echo "Made Voca.xcodeproj → $APP_URL. Building needs Xcode (the App Store's, not just the Command Line Tools)." >&2
  exit 0
fi
xcodebuild -project Voca.xcodeproj -scheme Voca -configuration Debug \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath build -quiet build
echo "Built $(pwd)/build/Build/Products/Debug-iphonesimulator/Voca.app → $APP_URL"
