#!/usr/bin/env bash
# Builds crazygames/emberstair/emberstair-crazygames.zip (index.html at the zip root). Run from anywhere.
set -euo pipefail
cd "$(dirname "$0")/../.."
npm run build:crazygames
rm -f crazygames/emberstair/emberstair-crazygames.zip
ZIP=crazygames/emberstair/emberstair-crazygames.zip
# GNU tar ignores -a for .zip and writes a tar archive; bsdtar writes a real zip.
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*) BSDTAR=/c/Windows/System32/tar.exe ;;
  *) BSDTAR=bsdtar ;;
esac
"$BSDTAR" -a -c -f "$ZIP" -C dist-crazygames index.html assets
[ "$(head -c 2 "$ZIP")" = "PK" ] || { echo "$ZIP is not a zip archive" >&2; exit 1; }
