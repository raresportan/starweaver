#!/bin/sh
set -eu
cd "$(dirname "$0")"
output=${1:-dist}
mkdir -p "$output"
cp src/index.html src/*.js src/sky.png "$output/"
python3 web/build-offline.py "$output"
