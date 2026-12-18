#!/usr/bin/env bash
# Builds "Voca.app" into macos/dist.
#   ./build.sh        the live app (v.trile.site) and the Supabase project in ../.env
#   ./build.sh dev    the local app (npm run dev, port 5173) and the same Supabase
# VOCA_APP_URL / VOCA_SUPABASE_URL override either; VOCA_VERSION sets the version and VOCA_DIST
# the folder.
set -euo pipefail
cd "$(dirname "$0")"

if [ "${1:-prod}" = dev ]; then
  APP_URL="${VOCA_APP_URL:-http://localhost:5173/}"
else
  APP_URL="${VOCA_APP_URL:-https://v.trile.site/}"
fi
# Sign-in must go to the same Supabase project the pages talk to.
SUPABASE_URL="${VOCA_SUPABASE_URL:-$(grep -E '^VITE_SUPABASE_URL=' ../.env 2>/dev/null | cut -d= -f2- || true)}"
if [ -z "$SUPABASE_URL" ]; then
  echo "No Supabase URL: set VOCA_SUPABASE_URL or VITE_SUPABASE_URL in ../.env" >&2
  exit 1
fi
VERSION="${VOCA_VERSION:-$(date +%Y.%m.%d)}"

# One logo for web and Mac: the app icon is drawn from the web app's.
LOGO=../public/icon.svg
if [ "$LOGO" -nt icon/AppIcon.icns ]; then
  swift icon/make-icon.swift
fi

swift build -c release --product VocaMac
BIN="$(swift build -c release --show-bin-path)/VocaMac"

OUT="${VOCA_DIST:-dist}"
APP="$OUT/Voca.app"
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp "$BIN" "$APP/Contents/MacOS/VocaMac"
cp icon/AppIcon.icns "$APP/Contents/Resources/AppIcon.icns"
sed -e "s|__APP_URL__|$APP_URL|" -e "s|__SUPABASE_URL__|$SUPABASE_URL|" \
  -e "s|__VERSION__|$VERSION|g" Info.plist > "$APP/Contents/Info.plist"
# Signed with a lasting identity when there is one, so macOS keeps the Accessibility permission
# from one build to the next; an ad-hoc signature is a new app to it every time.
IDENTITY="${VOCA_SIGN_IDENTITY:-Voca Dev}"
if security find-identity -p codesigning | grep -q "\"$IDENTITY\""; then
  codesign --force --sign "$IDENTITY" "$APP"
else
  echo "No \"$IDENTITY\" signing identity: signing ad hoc, so Accessibility must be granted again." >&2
  codesign --force --sign - "$APP"
fi

echo "Built $(pwd)/$APP → $APP_URL"
