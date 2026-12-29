#!/bin/sh
set -eu
cd "$(dirname "$0")"
app=Starweaver.app
dest="$app/Contents"
mkdir -p "$dest/MacOS" "$dest/Resources"
cp src/Info.plist "$dest/"
cp src/*.html src/*.js src/*.png src/*.icns "$dest/Resources/"
swiftc -O -module-cache-path "${TMPDIR:-/tmp}/StarweaverModules" src/main.swift -o "$dest/MacOS/Starweaver" "$@"
codesign --force --sign - "$app"
codesign --verify --strict --deep "$app"
if [ "${2:-}" = TEST ]; then
  sed -i '' 's/games.astra.starweaver/games.astra.starweaverQA/' "$dest/Info.plist"
  cat work/qa.js >> "$dest/Resources/game.js"
  codesign --force --sign - "$app"
fi
