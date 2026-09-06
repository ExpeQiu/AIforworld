#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

echo "==> wiki-lint"
npm run lint:wiki

echo "==> build"
npm run build

echo "==> verify dist"
test -f dist/index.html
test -f dist/llms.txt
test -f dist/api/pages.json
test -f dist/api/profile.json
test -f dist/robots.txt

echo "==> verify 通过"
