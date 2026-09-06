#!/usr/bin/env bash
# 知识空间停止：转发 bin/space stop
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
exec "$ROOT/bin/space" stop "$@"
