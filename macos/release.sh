#!/usr/bin/env bash
# Builds the live app for sharing through Homebrew: dist/release/Voca-<version>.zip and the cask
# that installs it, dist/release/voca.rb. It shares Dreamer Notes' tap, tomzaku/homebrew-dreamer.
#   ./release.sh              today's date as the version (2026.12.17)
#   ./release.sh 2026.12.17.2 a second release on the same day
set -euo pipefail
cd "$(dirname "$0")"

VERSION="${1:-$(date +%Y.%m.%d)}"
TAP_OWNER="${TAP_OWNER:-tomzaku}"

OUT=dist/release
# Its own folder: dist holds the dev build you may be running.
VOCA_VERSION="$VERSION" VOCA_DIST="$OUT" ./build.sh
ZIP="$OUT/Voca-$VERSION.zip"
rm -f "$ZIP"
# ditto keeps the app's signature and permissions intact; zip doesn't.
ditto -c -k --keepParent "$OUT/Voca.app" "$ZIP"
SHA="$(shasum -a 256 "$ZIP" | cut -d' ' -f1)"
sed -e "s|__VERSION__|$VERSION|" -e "s|__SHA256__|$SHA|" -e "s|__TAP_OWNER__|$TAP_OWNER|" \
  homebrew/voca.rb > "$OUT/voca.rb"

cat <<DONE
Built $ZIP ($SHA)
Cask:  $OUT/voca.rb

Next, in github.com/$TAP_OWNER/homebrew-dreamer:
  1. Put $OUT/voca.rb at Casks/voca.rb and push it.
  2. gh release create voca-v$VERSION "$ZIP" --repo $TAP_OWNER/homebrew-dreamer \\
       --title "Voca $VERSION" --latest=false
     (--latest=false: "latest" is how Dreamer Notes finds its own updates.)
Friends then install with:
  brew tap $TAP_OWNER/dreamer && brew install --cask voca
DONE
