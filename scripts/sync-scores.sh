#!/bin/sh
# Copies the scores page from the scorecard repo into client/public/scores.
# Edit it there, never here: https://github.com/jasonschmidt1983-ai/blind-cricket-scorecard/tree/main/listen
# Run: sh scripts/sync-scores.sh [path to a clone of blind-cricket-scorecard], then pnpm build:pages
set -e
from="${1:-../blind-cricket-scorecard}/listen"
to="$(dirname "$0")/../client/public/scores"
test -f "$from/index.html" || { echo "No scores page in $from"; exit 1; }
rm -rf "$to"
mkdir -p "$to"
cp "$from"/index.html "$from"/*.js "$to"
cp -R "$from/fonts" "$from/img" "$from/music" "$from/voice" "$to"
echo "Copied $(find "$to" -type f | wc -l) files."
